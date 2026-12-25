import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import { Mail, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [resetUrl, setResetUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const { success, error: toastError } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await authAPI.forgotPassword({ email });
      setSubmitted(true);
      setResetUrl(res.data.reset_url || '');
      success('Password reset link generated successfully!');
    } catch (err) {
      const msg = err.response?.data?.errors?.email?.[0] || 'Unable to process request. Ensure email is registered.';
      setErrorMsg(msg);
      toastError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '4rem 1.5rem', display: 'flex', justifyContent: 'center' }}>
      <div style={{
        maxWidth: '460px',
        width: '100%',
        backgroundColor: '#FFFFFF',
        padding: '2.5rem',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-xl)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            backgroundColor: 'var(--forest-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--forest-green)',
            margin: '0 auto 1rem auto'
          }}>
            <Mail size={24} />
          </div>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '0.4rem' }}>Reset Password</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)' }}>
            Enter your registered email address to receive password reset instructions.
          </p>
        </div>

        {errorMsg && (
          <div style={{
            backgroundColor: 'var(--error-bg)',
            color: 'var(--error)',
            padding: '0.85rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.25rem',
            fontSize: '0.85rem'
          }}>
            {errorMsg}
          </div>
        )}

        {submitted ? (
          <div style={{ textAlign: 'center' }}>
            <div style={{
              backgroundColor: 'var(--success-bg)',
              color: 'var(--success)',
              padding: '1.25rem',
              borderRadius: 'var(--radius-md)',
              marginBottom: '1.5rem',
              fontSize: '0.9rem'
            }}>
              <CheckCircle2 size={32} style={{ margin: '0 auto 0.5rem auto' }} />
              <div>Password reset instructions generated!</div>
              {resetUrl && (
                <div style={{ marginTop: '0.75rem', fontSize: '0.82rem', wordBreak: 'break-all' }}>
                  <strong>Demo Direct Reset Link:</strong><br />
                  <a href={resetUrl} style={{ color: 'var(--forest-green)', textDecoration: 'underline' }}>
                    Click here to reset your password
                  </a>
                </div>
              )}
            </div>
            <Link to="/login" className="btn btn-outline" style={{ width: '100%' }}>
              <ArrowLeft size={16} /> Return to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label className="form-label">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@example.com"
                className="form-control"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width: '100%', padding: '0.8rem' }}
            >
              {loading ? 'Processing...' : (
                <>
                  <Send size={16} /> Send Reset Link
                </>
              )}
            </button>
            <div style={{ textAlign: 'center', marginTop: '0.5rem' }}>
              <Link to="/login" style={{ fontSize: '0.85rem', color: 'var(--forest-green)', fontWeight: 600 }}>
                Remember your password? Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
