import { useState, useEffect } from 'react';
import { authHeader } from '../auth.js';
import HeaderDecor from '../components/HeaderDecor.jsx';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

export default function AdminDashboard() {
  const [manufacturers, setManufacturers] = useState([]);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [mfgRes, batchRes] = await Promise.all([
        fetch(`${API_BASE}/api/admin/manufacturers`, { headers: authHeader() }),
        fetch(`${API_BASE}/api/admin/batches`, { headers: authHeader() }),
      ]);
      const mfgData = await mfgRes.json();
      const batchData = await batchRes.json();
      setManufacturers(mfgData.manufacturers || []);
      setBatches(batchData.batches || []);
    } catch (err) {
      setActionError('Could not load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (id) => {
    await fetch(`${API_BASE}/api/admin/manufacturers/${id}/approve`, {
      method: 'PUT',
      headers: authHeader(),
    });
    loadData();
  };

  const handleReject = async (id) => {
    await fetch(`${API_BASE}/api/admin/manufacturers/${id}/reject`, {
      method: 'PUT',
      headers: authHeader(),
    });
    loadData();
  };

  const handleDeleteBatch = async (id) => {
    if (!confirm('Delete this batch and all its QR codes? This cannot be undone.')) return;
    await fetch(`${API_BASE}/api/admin/batches/${id}`, {
      method: 'DELETE',
      headers: authHeader(),
    });
    loadData();
  };

  return (
    <div className="app-shell">
      <header className="header">
        <HeaderDecor />
        <p className="eyebrow">Admin Console</p>
        <h1>Platform Oversight</h1>
        <p>Approve manufacturers and monitor registered medicine batches.</p>
      </header>

      <main className="main">
        {loading && <p style={{ fontFamily: 'var(--font-mono)', fontSize: '13px' }}>Loading…</p>}
        {actionError && <p style={{ color: 'var(--suspicious)' }}>{actionError}</p>}

        <section>
          <p className="eyebrow">Manufacturers</p>
          {manufacturers.length === 0 && !loading && (
            <p style={{ fontSize: '13px', color: 'var(--ink-soft)' }}>No manufacturers yet.</p>
          )}
          {manufacturers.map((m) => (
            <div key={m.id} className="admin-row">
              <div>
                <strong>{m.name}</strong>
                <div className="admin-row-meta">{m.email} · License {m.license_no}</div>
              </div>
              <div className="admin-row-actions">
                <span className={`status-pill status-${m.status}`}>{m.status}</span>
                {m.status !== 'approved' && (
                  <button className="mini-button approve" onClick={() => handleApprove(m.id)}>
                    Approve
                  </button>
                )}
                {m.status !== 'rejected' && (
                  <button className="mini-button reject" onClick={() => handleReject(m.id)}>
                    Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </section>

        <section>
          <p className="eyebrow">All Registered Batches</p>
          {batches.length === 0 && !loading && (
            <p style={{ fontSize: '13px', color: 'var(--ink-soft)' }}>No batches yet.</p>
          )}
          {batches.map((b) => (
            <div key={b.id} className="admin-row">
              <div>
                <strong>{b.medicine_name}</strong>
                <div className="admin-row-meta">
                  {b.batch_no} · {b.manufacturer_name} · expires {new Date(b.expiry_date).toLocaleDateString()}
                </div>
              </div>
              <div className="admin-row-actions">
                <button className="mini-button reject" onClick={() => handleDeleteBatch(b.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))}
        </section>
      </main>

      <p className="footer-note">MedVerify · admin console</p>
    </div>
  );
}