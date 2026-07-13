// A small set of decorative, non-interactive medical/pharma visuals.
// Purely cosmetic — renders behind the header text, no effect on logic.
export default function HeaderDecor() {
  return (
    <>
      <svg
        className="ekg-line"
        viewBox="0 0 400 22"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 11 H130 L145 2 L158 20 L172 11 H210 L222 4 L232 18 L244 11 H400" />
      </svg>

      {/* capsule */}
      <svg
        className="float-icon icon-1"
        style={{ top: 18, right: 70, width: 22, height: 22 }}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-20 12 12)" />
        <line x1="8" y1="7" x2="16" y2="17" transform="rotate(-20 12 12)" />
      </svg>

      {/* molecule */}
      <svg
        className="float-icon icon-2"
        style={{ top: 46, right: 24, width: 20, height: 20 }}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        aria-hidden="true"
      >
        <circle cx="6" cy="18" r="2.4" />
        <circle cx="18" cy="6" r="2.4" />
        <circle cx="18" cy="18" r="2.4" />
        <line x1="6" y1="18" x2="18" y2="6" />
        <line x1="6" y1="18" x2="18" y2="18" />
      </svg>

      {/* cross */}
      <svg
        className="float-icon icon-3"
        style={{ top: 10, right: 20, width: 16, height: 16 }}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <line x1="12" y1="4" x2="12" y2="20" />
        <line x1="4" y1="12" x2="20" y2="12" />
      </svg>
    </>
  );
}