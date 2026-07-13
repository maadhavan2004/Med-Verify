import { useState, useEffect } from 'react';
import ScanPage from './pages/ScanPage.jsx';
import ManufacturerDashboard from './pages/ManufacturerDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import GlobalBackground from './components/GlobalBackground.jsx';
import { getAuth, clearAuth } from './auth.js';

export default function App() {
  const [view, setView] = useState('scan'); // 'scan' | 'login' | 'signup' | 'manufacturer' | 'admin'
  const [auth, setAuth] = useState(getAuth());

  // If already logged in on page load, jump straight to the right dashboard
  useEffect(() => {
    const existing = getAuth();
    if (existing?.role === 'manufacturer') setView('manufacturer');
    if (existing?.role === 'admin') setView('admin');
  }, []);

  const handleLoggedIn = (role) => {
    setAuth(getAuth());
    setView(role === 'admin' ? 'admin' : 'manufacturer');
  };

  const handleLogout = () => {
    clearAuth();
    setAuth(null);
    setView('scan');
  };

  const renderProtected = (role, Component) => {
    if (auth?.role !== role) {
      return <LoginPage onLoggedIn={handleLoggedIn} onGoToSignup={() => setView('signup')} />;
    }
    return <Component />;
  };

  return (
    <div>
      <GlobalBackground />
      <div className="view-toggle">
        <button className={view === 'scan' ? 'active' : ''} onClick={() => setView('scan')}>
          Customer Scan
        </button>
        <button
          className={view === 'manufacturer' ? 'active' : ''}
          onClick={() => setView(auth?.role === 'manufacturer' ? 'manufacturer' : 'login')}
        >
          Manufacturer
        </button>
        <button
          className={view === 'admin' ? 'active' : ''}
          onClick={() => setView(auth?.role === 'admin' ? 'admin' : 'login')}
        >
          Admin
        </button>
        {auth && (
          <button onClick={handleLogout} title={`Logged in as ${auth.email}`}>
            Log Out
          </button>
        )}
      </div>

      {view === 'scan' && <ScanPage />}
      {view === 'login' && (
        <LoginPage onLoggedIn={handleLoggedIn} onGoToSignup={() => setView('signup')} />
      )}
      {view === 'signup' && <SignupPage onGoToLogin={() => setView('login')} />}
      {view === 'manufacturer' && renderProtected('manufacturer', ManufacturerDashboard)}
      {view === 'admin' && renderProtected('admin', AdminDashboard)}
    </div>
  );
}