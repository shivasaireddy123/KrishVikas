import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Sprout, LogIn, Lock, Mail, ArrowRight, ShieldCheck, UserCheck } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { login } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email || !password) {
      setErrorMessage('Please provide both email and password.');
      return;
    }

    setLoading(true);
    try {
      const user = await login(email, password);
      success(`Welcome back, ${user.first_name || user.username}!`);
      if (user.role === 'OFFICER' || user.role === 'ADMIN') {
        navigate('/admin-dashboard');
      } else {
        navigate(from === '/' ? '/dashboard' : from);
      }
    } catch (err) {
      let msg;
      let toastMsg = 'Login failed. Please check your credentials.';

      if (!err.response) {
        msg = err.message?.includes('VITE_API_BASE_URL')
          ? err.message
          : 'Unable to reach the backend API. Ensure the backend is running, CORS allows this domain, and VITE_API_BASE_URL is configured on your frontend host.';
        toastMsg = 'Backend connection failed.';
      } else if (err.response.status >= 500) {
        msg = `Backend server error (${err.response.status}). Please check your backend deployment logs and database connection.`;
        toastMsg = 'Backend server error.';
      } else if (err.response.status === 404 || err.response.status === 405) {
        msg = `Auth endpoint not found (${err.response.status}). Ensure VITE_API_BASE_URL points to your backend API (e.g. https://your-backend.onrender.com/api).`;
        toastMsg = 'API endpoint misconfigured.';
      } else if (typeof err.response?.data === 'string' && err.response.data.toLowerCase().includes('<html')) {
        msg = 'Received an HTML page instead of JSON from the API. Check VITE_API_BASE_URL and DJANGO_ALLOWED_HOSTS.';
        toastMsg = 'API configuration error.';
      } else {
        const extracted =
          err.response?.data?.errors?.non_field_errors?.[0] ||
          err.response?.data?.errors ||
          err.response?.data?.detail ||
          'Invalid credentials. Please verify your email and password.';
        msg = typeof extracted === 'string' ? extracted : JSON.stringify(extracted);
      }

      setErrorMessage(msg);
      toastError(toastMsg);
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = (role) => {
    if (role === 'FARMER') {
      setEmail('farmer@krishivikas.org');
      setPassword('Farmer@12345');
    } else {
      setEmail('officer@krishivikas.org');
      setPassword('Officer@12345');
    }
    setErrorMessage('');
  };

  return (
    <div className="container" style={{
      padding: '4rem 1.5rem',
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        width: '100%',
        maxWidth: '460px',
        backgroundColor: '#FFFFFF',
        borderRadius: 'var(--radius-xl)',
        padding: '2.5rem',
        border: '1px solid var(--border-color)',
        boxShadow: 'var(--shadow-xl)'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: '16px',
            backgroundColor: 'var(--forest-green)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            margin: '0 auto 1rem auto',
            boxShadow: '0 4px 14px rgba(35, 78, 50, 0.25)'
          }}>
            <Sprout size={28} />
          </div>
          <h2 style={{ fontSize: '1.85rem', marginBottom: '0.35rem' }}>Welcome to KrishiVikas</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--earth-muted)' }}>
            Sign in to access your farm dashboard & advisories
          </p>
        </div>

        {/* 1-Click Demo Logins */}
        <div style={{
          backgroundColor: 'var(--bg-muted)',
          borderRadius: 'var(--radius-md)',
          padding: '1rem',
          marginBottom: '1.75rem',
          border: '1px solid var(--border-color)'
        }}>
          <div style={{
            fontSize: '0.75rem',
            fontWeight: 700,
            color: 'var(--forest-green)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: '0.65rem'
          }}>
            Quick 1-Click Demo Evaluation
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={() => setDemoCredentials('FARMER')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                padding: '0.55rem 0.6rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--border-color)',
                fontSize: '0.82rem',
                fontWeight: 700,
                color: 'var(--forest-green)',
                cursor: 'pointer'
              }}
            >
              <UserCheck size={15} /> Demo Farmer
            </button>
            <button
              type="button"
              onClick={() => setDemoCredentials('OFFICER')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                padding: '0.55rem 0.6rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--border-color)',
                fontSize: '0.82rem',
                fontWeight: 700,
                color: 'var(--terracotta)',
                cursor: 'pointer'
              }}
            >
              <ShieldCheck size={15} /> Demo Officer
            </button>
          </div>
        </div>

        {/* Error notification */}
        {errorMessage && (
          <div style={{
            backgroundColor: 'var(--error-bg)',
            color: 'var(--error)',
            padding: '0.85rem 1rem',
            borderRadius: 'var(--radius-md)',
            marginBottom: '1.25rem',
            fontSize: '0.85rem',
            lineHeight: 1.4
          }}>
            {errorMessage}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. farmer@krishivikas.org"
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.6rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-muted)'
                }}
              />
              <Mail size={18} color="var(--earth-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                Password
              </label>
              <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: 'var(--forest-green)', fontWeight: 600 }}>
                Forgot Password?
              </Link>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem 0.75rem 2.6rem',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-muted)'
                }}
              />
              <Lock size={18} color="var(--earth-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.8rem', marginTop: '0.5rem', fontSize: '1rem' }}
          >
            {loading ? 'Authenticating...' : (
              <>
                <LogIn size={18} /> Sign In
              </>
            )}
          </button>
        </form>

        {/* Registration navigation */}
        <div style={{
          marginTop: '2rem',
          paddingTop: '1.5rem',
          borderTop: '1px solid var(--border-color)',
          textAlign: 'center',
          fontSize: '0.9rem',
          color: 'var(--earth-muted)'
        }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--forest-green)', fontWeight: 700 }}>
            Register as Farmer
          </Link>
          <div style={{ marginTop: '0.5rem', fontSize: '0.82rem' }}>
            Are you an Agriculture Officer?{' '}
            <Link to="/register-officer" style={{ color: 'var(--terracotta)', fontWeight: 700 }}>
              Register Officer Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
