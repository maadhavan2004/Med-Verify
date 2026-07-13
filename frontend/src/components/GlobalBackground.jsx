// A fixed, full-viewport decorative background: glowing gradient orbs,
// drifting medical/pharma icons, and a wide EKG pulse line.
// Purely visual — sits behind everything, no effect on app logic.
export default function GlobalBackground() {
  return (
    <div className="global-bg" aria-hidden="true">
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />
      <div className="bg-orb orb-3" />

      <svg className="bg-ekg-full" viewBox="0 0 1200 60" preserveAspectRatio="none">
        <path d="M0 30 H380 L400 8 L420 52 L440 30 H520 L536 14 L550 46 L566 30 H1200" />
      </svg>

      {/* DNA helix */}
      <svg className="bg-icon icon-dna" viewBox="0 0 40 80" fill="none" stroke="currentColor" strokeWidth="1.4">
        <path d="M6 4 C6 20 34 20 34 36 C34 52 6 52 6 68" />
        <path d="M34 4 C34 20 6 20 6 36 C6 52 34 52 34 68" />
        <line x1="8.5" y1="10" x2="31.5" y2="10" />
        <line x1="10.5" y1="19" x2="29.5" y2="19" />
        <line x1="8.5" y1="30" x2="31.5" y2="30" opacity="0" />
        <line x1="9" y1="42" x2="31" y2="42" />
        <line x1="10.5" y1="53" x2="29.5" y2="53" />
        <line x1="8.5" y1="62" x2="31.5" y2="62" />
      </svg>

      {/* Molecule cluster */}
      <svg className="bg-icon icon-molecule" viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle cx="12" cy="46" r="5" />
        <circle cx="42" cy="12" r="5" />
        <circle cx="48" cy="42" r="5" />
        <circle cx="20" cy="16" r="4" />
        <line x1="12" y1="46" x2="42" y2="12" />
        <line x1="12" y1="46" x2="48" y2="42" />
        <line x1="42" y1="12" x2="20" y2="16" />
      </svg>

      {/* Capsule */}
      <svg className="bg-icon icon-capsule" viewBox="0 0 60 26" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="2" y="2" width="56" height="22" rx="11" />
        <line x1="30" y1="2" x2="30" y2="24" />
      </svg>

      {/* Cross */}
      <svg className="bg-icon icon-cross" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="2.4">
        <line x1="20" y1="4" x2="20" y2="36" />
        <line x1="4" y1="20" x2="36" y2="20" />
      </svg>

      {/* Pulse pill */}
      <svg className="bg-icon icon-capsule2" viewBox="0 0 60 26" fill="none" stroke="currentColor" strokeWidth="1.6">
        <rect x="2" y="2" width="56" height="22" rx="11" />
        <line x1="30" y1="2" x2="30" y2="24" />
      </svg>

      {/* Small molecule 2 */}
      <svg className="bg-icon icon-molecule2" viewBox="0 0 60 60" fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle cx="30" cy="10" r="4.5" />
        <circle cx="10" cy="40" r="4.5" />
        <circle cx="50" cy="40" r="4.5" />
        <line x1="30" y1="10" x2="10" y2="40" />
        <line x1="30" y1="10" x2="50" y2="40" />
        <line x1="10" y1="40" x2="50" y2="40" />
      </svg>
    </div>
  );
}