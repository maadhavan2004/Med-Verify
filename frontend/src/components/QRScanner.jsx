import { useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

// A thin wrapper around the open-source html5-qrcode library.
// It starts the device camera, watches for a QR code in frame,
// and calls onScan(text) the moment one is decoded.
export default function QRScanner({ onScan, active }) {
  const scannerRef = useRef(null);
  const containerId = 'qr-reader';

  useEffect(() => {
    if (!active) return;

    const html5QrCode = new Html5Qrcode(containerId);
    scannerRef.current = html5QrCode;
    let isRunning = false;

    html5QrCode
      .start(
        { facingMode: 'environment' }, // use back camera on phones
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          // A QR code was successfully read
          onScan(decodedText);
        },
        () => {
          // fires continuously while no QR is in frame — safe to ignore
        }
      )
      .then(() => {
        isRunning = true;
      })
      .catch((err) => {
        console.error('Camera start failed:', err);
      });

    // Cleanup: stop the camera when component unmounts or scanning pauses
    return () => {
      if (isRunning) {
        html5QrCode.stop().catch(() => {});
      }
    };
  }, [active, onScan]);

  return <div id={containerId} />;
}