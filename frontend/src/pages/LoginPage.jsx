import { useState } from 'react';
import { saveAuth } from '../auth.js';
import HeaderDecor from '../components/HeaderDecor.jsx';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

export default function LoginPage({ onLoggedIn, onGoToSignup }) {
  const [role, setRole] = useState('manufacturer'); // 'manufacturer' | 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const endpoint =
      role === 'admin' ? '/api/auth/admin/login' : '/api/auth/manufacturer/login';

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }

      saveAuth({ token: data.token, role, email });
      onLoggedIn(role);
    } catch (err) {
      setError('Could not reach the server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="header">
        <HeaderDecor />
        <p className="eyebrow">Sign In</p>
        <h1>MedVerify Access</h1>
        <p>Log in to manage medicines or oversee the platform.</p>
      </header>

      <main className="main">
        <div className="view-toggle" style={{ maxWidth: 'none' }}>
          <button
            type="button"
            className={role === 'manufacturer' ? 'active' : ''}
            onClick={() => setRole('manufacturer')}
          >
            Manufacturer
          </button>
          <button
            type="button"
            className={role === 'admin' ? 'active' : ''}
            onClick={() => setRole('admin')}
          >
            Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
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
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="auth-input"
          />
          <button type="submit" disabled={loading} className="auth-button">
            {loading ? 'Logging in…' : 'Log In'}
          </button>
          {error && <p style={{ color: 'var(--suspicious)', fontSize: '13px' }}>{error}</p>}
        </form>

        {role === 'manufacturer' && (
          <p style={{ fontSize: '13px', color: 'var(--ink-soft)', textAlign: 'center' }}>
            New manufacturer?{' '}
            <button
              type="button"
              onClick={onGoToSignup}
              style={{ background: 'none', border: 'none', color: 'var(--amber)', cursor: 'pointer', fontWeight: 600 }}
            >
              Create an account
            </button>
          </p>
        )}
      </main>
    </div>
  );
}