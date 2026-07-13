import { useState, useCallback, useRef } from 'react';
import QRScanner from '../components/QRScanner.jsx';
import HeaderDecor from '../components/HeaderDecor.jsx';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

export default function ScanPage() {
  const [scanning, setScanning] = useState(true);
  const [manualCode, setManualCode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const lastScannedRef = useRef(null); // prevents the same code firing repeatedly

  const submitScan = useCallback(async (qrCode) => {
    if (!qrCode || loading) return;

    // Debounce: the camera fires the callback many times per second while
    // a code is in frame, so ignore repeats of the same code in quick succession
    if (lastScannedRef.current === qrCode) return;
    lastScannedRef.current = qrCode;

    setLoading(true);
    setScanning(false);

    try {
      const res = await fetch(
        `${API_BASE}/api/scan/${encodeURIComponent(qrCode)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ location: 'Web Scan' }),
        }
      );
      const data = await res.json();
      setResult({ ...data, http_status: res.status });
    } catch (err) {
      setResult({
        verdict: 'ERROR',
        message: 'Could not reach the verification server. Is the backend running?',
      });
    } finally {
      setLoading(false);
    }
  }, [loading]);

  const handleManualSubmit = (e) => {
    e.preventDefault();
    lastScannedRef.current = null; // allow manual re-checks of the same code
    submitScan(manualCode.trim());
  };

  const scanAgain = () => {
    setResult(null);
    lastScannedRef.current = null;
    setScanning(true);
  };

  const verdictClass = result
    ? result.verdict === 'GENUINE'
      ? 'verified'
      : result.verdict === 'SUSPICIOUS'
      ? 'suspicious'
      : 'fake'
    : '';

  const sealSymbol =
    result?.verdict === 'GENUINE' ? '✓' : result?.verdict === 'SUSPICIOUS' ? '!' : '✕';

  return (
    <div className="app-shell">
      <header className="header">
        <HeaderDecor />
        <p className="eyebrow">Batch Authentication</p>
        <h1>MedVerify</h1>
        <p>Scan the code printed on your medicine strip to confirm it's genuine.</p>
      </header>

      <main className="main">
        <div className="scanner-card">
          {scanning ? (
            <>
              <QRScanner onScan={submitScan} active={scanning} />
              <div className="scanner-corners">
                <span className="corner-tl" />
                <span className="corner-tr" />
                <span className="corner-bl" />
                <span className="corner-br" />
              </div>
            </>
          ) : (
            <div className="scanner-placeholder">
              {loading ? 'Checking code…' : 'Camera paused'}
            </div>
          )}
        </div>

        <form className="manual-entry" onSubmit={handleManualSubmit}>
          <input
            type="text"
            placeholder="or type code manually, e.g. QR-9f8e7d6c..."
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
          />
          <button type="submit" disabled={!manualCode.trim() || loading}>
            Check
          </button>
        </form>

        {result && (
          <div className={`result ${verdictClass}`}>
            <div className="seal">{sealSymbol}</div>
            <div className="result-body">
              <h2>
                {result.verdict === 'GENUINE' && 'Genuine'}
                {result.verdict === 'SUSPICIOUS' && 'Suspicious'}
                {result.verdict === 'FAKE' && 'Not Recognized'}
                {result.verdict === 'ERROR' && 'Connection Error'}
              </h2>
              <p>{result.message}</p>
              {result.qr_code && (
                <div className="result-meta">
                  <span><strong>Code:</strong> {result.qr_code}</span>
                  {typeof result.scan_count !== 'undefined' && (
                    <span><strong>Scans:</strong> {result.scan_count}</span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {!scanning && (
          <button
            className="manual-entry"
            style={{
              background: 'transparent',
              border: '1px solid var(--line)',
              padding: '10px',
              fontFamily: 'var(--font-body)',
              fontSize: '13px',
              cursor: 'pointer',
            }}
            onClick={scanAgain}
          >
            Scan another code
          </button>
        )}
      </main>

      <p className="footer-note">
        MedVerify · verifying against manufacturer records in real time
      </p>
    </div>
  );
}