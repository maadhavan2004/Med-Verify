import { useState, useEffect } from 'react';
import { authHeader } from '../auth.js';
import HeaderDecor from '../components/HeaderDecor.jsx';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

export default function ManufacturerDashboard() {
  const [medicineName, setMedicineName] = useState('');
  const [batchNo, setBatchNo] = useState('');
  const [mfgDate, setMfgDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState('');

  const [batches, setBatches] = useState([]);
  const [selectedBatchId, setSelectedBatchId] = useState('');

  const [quantity, setQuantity] = useState('5');
  const [medicines, setMedicines] = useState([]);
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState('');

  const loadBatches = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/medicines/batches`, {
        headers: authHeader(),
      });
      const data = await res.json();
      setBatches(data.batches || []);
      if (data.batches?.length && !selectedBatchId) {
        setSelectedBatchId(String(data.batches[0].id));
      }
    } catch (err) {
      console.error('Could not load batches', err);
    }
  };

  useEffect(() => {
    loadBatches();
  }, []);

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    setAddError('');
    setAddLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/medicines/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({
          medicine_name: medicineName,
          batch_no: batchNo,
          mfg_date: mfgDate,
          expiry_date: expiryDate,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setAddError(data.error || 'Could not add medicine');
        return;
      }

      setMedicineName('');
      setBatchNo('');
      setMfgDate('');
      setExpiryDate('');
      await loadBatches();
      setSelectedBatchId(String(data.batch.id));
    } catch (err) {
      setAddError('Could not reach the server. Is the backend running?');
    } finally {
      setAddLoading(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenError('');
    setGenLoading(true);
    setMedicines([]);

    try {
      const res = await fetch(`${API_BASE}/api/medicines/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({
          batch_id: Number(selectedBatchId),
          quantity: Number(quantity),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setGenError(data.error || 'Something went wrong');
        return;
      }

      setMedicines(data.medicines);
    } catch (err) {
      setGenError('Could not reach the server. Is the backend running?');
    } finally {
      setGenLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="header">
        <HeaderDecor />
        <p className="eyebrow">Manufacturer Portal</p>
        <h1>Register Medicines</h1>
        <p>Add a new medicine batch, then generate QR codes to print on packaging.</p>
      </header>

      <main className="main">
        <form onSubmit={handleAddMedicine} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <p className="eyebrow" style={{ marginTop: 0 }}>Add New Medicine</p>
          <input
            type="text"
            placeholder="Medicine name, e.g. Amoxicillin 250mg"
            value={medicineName}
            onChange={(e) => setMedicineName(e.target.value)}
            required
            className="auth-input"
          />
          <input
            type="text"
            placeholder="Batch number, e.g. BATCH-B456"
            value={batchNo}
            onChange={(e) => setBatchNo(e.target.value)}
            required
            className="auth-input"
          />
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="date"
              value={mfgDate}
              onChange={(e) => setMfgDate(e.target.value)}
              required
              className="auth-input"
            />
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              required
              className="auth-input"
            />
          </div>
          <button type="submit" disabled={addLoading} className="auth-button">
            {addLoading ? 'Adding…' : 'Add Medicine'}
          </button>
          {addError && <p style={{ color: 'var(--suspicious)', fontSize: '13px' }}>{addError}</p>}
        </form>

        <hr style={{ border: 'none', borderTop: '1px solid var(--line)' }} />

        <form onSubmit={handleGenerate} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <p className="eyebrow" style={{ marginTop: 0 }}>Generate QR Codes</p>
          <select
            value={selectedBatchId}
            onChange={(e) => setSelectedBatchId(e.target.value)}
            className="auth-input"
          >
            {batches.length === 0 && <option value="">No medicines registered yet</option>}
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.medicine_name} — {b.batch_no}
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="auth-input"
          />
          <button type="submit" disabled={genLoading || !selectedBatchId} className="auth-button">
            {genLoading ? 'Generating…' : 'Generate'}
          </button>
          {genError && <p style={{ color: 'var(--suspicious)', fontSize: '13px' }}>{genError}</p>}
        </form>

        {medicines.map((med) => (
          <div
            key={med.id}
            style={{
              border: '1px solid var(--line)',
              padding: '16px',
              display: 'flex',
              gap: '16px',
              alignItems: 'center',
            }}
          >
            <img src={med.qr_image} alt={med.qr_code} width={80} height={80} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
              {med.qr_code}
            </span>
          </div>
        ))}
      </main>

      <p className="footer-note">MedVerify · manufacturer batch registration</p>
    </div>
  );
}