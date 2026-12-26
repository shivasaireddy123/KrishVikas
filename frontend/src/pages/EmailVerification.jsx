import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams, useLocation } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CheckCircle2, AlertCircle, MailCheck, Send, Mail, KeyRound } from 'lucide-react';

// Deduplicate concurrent/StrictMode verification calls for the same OTP
const inFlightVerifications = new Map();

const verifyOtpOnce = (payload) => {
  const key = `${payload.email || ''}:${payload.otp}`;
  if (inFlightVerifications.has(key)) {
    return inFlightVerifications.get(key);
  }
  const promise = authAPI.verifyEmail(payload).finally(() => {
    setTimeout(() => inFlightVerifications.delete(key), 1500);
  });
  inFlightVerifications.set(key, promise);
  return promise;
};

const EmailVerification = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const { user, isAuthenticated, refreshProfile } = useAuth();
  const [email, setEmail] = useState(searchParams.get('email') || user?.email || '');
  const [otp, setOtp] = useState(searchParams.get('token') || searchParams.get('otp') || '');
  const [status, setStatus] = useState(
    user?.is_email_verified ? 'success' : 'idle'
  ); // 'idle' | 'loading' | 'success' | 'error'
  const [message, setMessage] = useState(
    user?.is_email_verified ? 'Your email address is already verified!' : ''
  );
  const [sendingOtp, setSendingOtp] = useState(false);
  const [sendError, setSendError] = useState('');
  const [sentInfo, setSentInfo] = useState(() => {
    if (location.state?.justRegistered) {
      const target = user?.email || 'your email';
      const mode = location.state?.deliveryMode || 'console';
      return {
        message:
          mode !== 'console'
            ? `A 6-digit verification OTP has been sent to ${target}. Please check your inbox (and spam folder) and enter it below.`
            : `Registration successful! The 6-digit verification OTP for ${target} was printed to the backend terminal (add EMAIL_HOST_PASSWORD in .env for Gmail delivery).`,
        deliveryMode: mode,
      };
    }
    return null;
  });
  const { success, error: toastError } = useToast();

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email);
    }
    if (user?.is_email_verified && status === 'idle') {
      setStatus('success');
      setMessage('Your email address is already verified!');
    }
  }, [user?.email, user?.is_email_verified]);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setSendError('Please enter your registered email address.');
      return;
    }

    setSendingOtp(true);
    setSendError('');
    setSentInfo(null);

    try {
      const res = await authAPI.resendVerification({ email: trimmedEmail });
      setSentInfo({
        message:
          res.data.message ||
          `6-digit verification OTP sent to ${trimmedEmail}. Check your inbox and enter it below.`,
        deliveryMode: res.data.delivery_mode || 'smtp',
      });
      if (res.data.delivery_mode === 'console') {
        success('6-digit OTP logged to backend console (add EMAIL_HOST_PASSWORD in .env for Gmail delivery).');
      } else {
        success(`6-digit OTP sent to ${trimmedEmail}. Check your inbox!`);
      }
    } catch (err) {
      const errDetail =
        err.response?.data?.errors?.email?.[0] ||
        err.response?.data?.message ||
        'Unable to send verification OTP. Check your email address.';
      setSendError(errDetail);
      toastError(errDetail);
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerify = useCallback(async (otpToVerify, emailOverride) => {
    const code = (otpToVerify ?? otp).trim().replace(/^['"]|['"]$/g, '');
    if (!code) {
      setMessage('Please enter the 6-digit verification OTP.');
      setStatus('error');
      return;
    }

    const targetEmail = (emailOverride ?? email).trim();
    setStatus('loading');
    setMessage('');
    try {
      const res = await verifyOtpOnce({
        otp: code,
        token: code,
        ...(targetEmail ? { email: targetEmail } : {}),
      });
      setStatus('success');
      setMessage(res.data.message || 'Email verified successfully!');
      if (isAuthenticated) {
        await refreshProfile();
      }
      success('Email verification completed.');
    } catch (err) {
      setStatus('error');
      const errDetail =
        err.response?.data?.errors?.otp?.[0] ||
        err.response?.data?.errors?.token?.[0] ||
        'Invalid or expired verification OTP.';
      setMessage(errDetail);
      toastError(errDetail);
    }
  }, [otp, email, isAuthenticated, refreshProfile, success, toastError]);

  useEffect(() => {
    const urlCode = searchParams.get('token') || searchParams.get('otp');
    const urlEmail = searchParams.get('email');
    if (urlEmail && !email) {
      setEmail(urlEmail);
    }
    if (urlCode && !user?.is_email_verified) {
      setOtp(urlCode);
      handleVerify(urlCode, urlEmail || email);
    }
  }, [searchParams]);

  return (
    <div className="container" style={{ padding: '4rem 1.5rem', display: 'flex', justifyContent: 'center' }}>
      <div style={{
        maxWidth: '500px',
        width: '100%',
        backgroundColor: '#FFFFFF',
        padding: '2.5rem',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-xl)',
        textAlign: 'center'
      }}>
        <div style={{
          width: '52px',
          height: '52px',
          borderRadius: '16px',
          backgroundColor: 'var(--forest-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--forest-green)',
          margin: '0 auto 1.25rem auto'
        }}>
          <MailCheck size={28} />
        </div>

        <h2 style={{ fontSize: '1.85rem', marginBottom: '0.4rem' }}>Email OTP Verification</h2>
        <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)', marginBottom: '1.5rem' }}>
          Verify your email with a 6-digit OTP to activate your agricultural advisory account
        </p>

        {status === 'loading' && (
          <div style={{ padding: '1.5rem 0' }}>
            <div style={{
              width: '36px',
              height: '36px',
              border: '3px solid var(--border-color)',
              borderTopColor: 'var(--forest-green)',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 1rem auto'
            }}></div>
            <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)' }}>Verifying OTP...</p>
          </div>
        )}

        {status === 'success' && (
          <div>
            <div style={{
              backgroundColor: 'var(--success-bg)',
              color: 'var(--success)',
              padding: '1.25rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.5rem',
              fontSize: '0.92rem'
            }}>
              <CheckCircle2 size={32} style={{ margin: '0 auto 0.5rem auto' }} />
              <div>{message}</div>
            </div>
            {isAuthenticated ? (
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/profile" className="btn btn-primary" style={{ flex: 1 }}>
                  Back to Profile
                </Link>
                <Link to="/dashboard" className="btn btn-outline" style={{ flex: 1 }}>
                  Go to Dashboard
                </Link>
              </div>
            ) : (
              <Link to="/login" className="btn btn-primary" style={{ width: '100%' }}>
                Continue to Login
              </Link>
            )}
          </div>
        )}

        {status === 'error' && (
          <div style={{
            backgroundColor: 'var(--error-bg)',
            color: 'var(--error)',
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.25rem',
            fontSize: '0.88rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            textAlign: 'left'
          }}>
            <AlertCircle size={20} style={{ flexShrink: 0 }} />
            <div>{message}</div>
          </div>
        )}

        {status !== 'success' && (
          <>
            {/* Step 1: Request 6-Digit OTP by email */}
            <form
              onSubmit={handleRequestOtp}
              style={{
                textAlign: 'left',
                backgroundColor: 'var(--bg-muted)',
                padding: '1.25rem',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border-color)',
                marginBottom: '1.5rem'
              }}
            >
              <label className="form-label" htmlFor="verify-email-input">
                <Mail size={14} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} />
                Send Verification OTP
              </label>
              <p style={{ fontSize: '0.82rem', color: 'var(--earth-muted)', marginBottom: '0.75rem' }}>
                Enter your registered email address to receive a 6-digit verification OTP.
              </p>

              {sendError && (
                <div style={{
                  backgroundColor: 'var(--error-bg)',
                  color: 'var(--error)',
                  padding: '0.7rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '0.75rem',
                  fontSize: '0.83rem'
                }}>
                  {sendError}
                </div>
              )}

              {sentInfo && (
                <div style={{
                  backgroundColor: sentInfo.deliveryMode === 'console' ? 'var(--warning-bg)' : 'var(--success-bg)',
                  color: sentInfo.deliveryMode === 'console' ? '#92400E' : 'var(--success)',
                  padding: '0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  marginBottom: '0.75rem',
                  fontSize: '0.83rem',
                  lineHeight: 1.45
                }}>
                  <div style={{ fontWeight: 600 }}>{sentInfo.message}</div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <input
                  id="verify-email-input"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="form-input"
                />
                <button
                  type="submit"
                  disabled={sendingOtp}
                  className="btn btn-outline-forest"
                  style={{ width: '100%', padding: '0.7rem' }}
                >
                  <Send size={15} />
                  {sendingOtp ? 'Sending OTP...' : 'Send 6-Digit OTP'}
                </button>
              </div>
            </form>

            {/* Step 2: Enter 6-Digit OTP */}
            <form onSubmit={(e) => { e.preventDefault(); handleVerify(); }} style={{ textAlign: 'left' }}>
              <div style={{ marginBottom: '1rem' }}>
                <label className="form-label" htmlFor="verify-otp-input">
                  <KeyRound size={14} style={{ verticalAlign: 'middle', marginRight: '0.35rem' }} />
                  6-Digit Verification OTP
                </label>
                <input
                  id="verify-otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP (e.g. 482913)"
                  className="form-input"
                  style={{
                    letterSpacing: '0.35em',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    textAlign: 'center',
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={status === 'loading'}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.8rem' }}
              >
                Verify OTP &amp; Activate Account
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default EmailVerification;
