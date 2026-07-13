import { useState } from 'react';
import HeaderDecor from '../components/HeaderDecor.jsx';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

export default function SignupPage({ onSignedUp, onGoToLogin }) {
  const [name, setName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/auth/manufacturer/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, license_no: licenseNo, email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Signup failed');
        return;
      }

      setSuccess(true);
    } catch (err) {
      setError('Could not reach the server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="app-shell">
        <header className="header">
        <HeaderDecor />
          <p className="eyebrow">Sign Up</p>
          <h1>Request Sent</h1>
        </header>
        <main className="main">
          <div className="result verified">
            <div className="seal">✓</div>
            <div className="result-body">
              <h2>Account Created</h2>
              <p>Your account is pending admin approval. You'll be able to log in once approved.</p>
            </div>
          </div>
          <button className="auth-button" onClick={onGoToLogin}>
            Back to Login
          </button>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="header">
        <HeaderDecor />
        <p className="eyebrow">Sign Up</p>
        <h1>Register as Manufacturer</h1>
        <p>Your account needs admin approval before you can start registering medicines.</p>
      </header>

      <main className="main">
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <input
            type="text"
            placeholder="Company name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="auth-input"
          />
          <input
            type="text"
            placeholder="License number"
            value={licenseNo}
            onChange={(e) => setLicenseNo(e.target.value)}
            required
            className="auth-input"
          />
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="auth-input"
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className="auth-input"
          />
          <button type="submit" disabled={loading} className="auth-button">
            {loading ? 'Creating account…' : 'Sign Up'}
          </button>
          {error && <p style={{ color: 'var(--suspicious)', fontSize: '13px' }}>{error}</p>}
        </form>

        <p style={{ fontSize: '13px', color: 'var(--ink-soft)', textAlign: 'center' }}>
          Already have an account?{' '}
          <button
            type="button"
            onClick={onGoToLogin}
            style={{ background: 'none', border: 'none', color: 'var(--amber)', cursor: 'pointer', fontWeight: 600 }}
          >
            Log in
          </button>
        </p>
      </main>
    </div>
  );
}