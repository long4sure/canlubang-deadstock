export function Logo({ compact = false, onClick }) {
  return (
    <button className="cd-logo logo-button" type="button" onClick={onClick}>
      {!compact && (
        <svg className="cd-logo-icon" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <ellipse cx="18" cy="17" rx="9" ry="9.5" fill="#f0ebe0" />
          <rect x="11" y="23" width="14" height="7" rx="1.5" fill="#f0ebe0" />
          <rect x="13" y="24.5" width="3.5" height="5" rx="0.8" fill="#0d0b08" />
          <rect x="18.5" y="24.5" width="3.5" height="5" rx="0.8" fill="#0d0b08" />
          <circle cx="15" cy="16" r="2.5" fill="#0d0b08" />
          <circle cx="21" cy="16" r="2.5" fill="#0d0b08" />
          <line x1="16" y1="20.5" x2="20" y2="20.5" stroke="#0d0b08" strokeWidth="1" strokeLinecap="round" />
          <rect x="24" y="4" width="11" height="16" rx="2" fill="#d4a843" transform="rotate(18 24 4)" />
          <circle cx="26.5" cy="7" r="1.3" fill="#0d0b08" transform="rotate(18 24 4)" />
          <line x1="27" y1="11" x2="32" y2="11" stroke="#0d0b08" strokeWidth="0.8" transform="rotate(18 24 4)" />
          <line x1="27" y1="13.5" x2="31" y2="13.5" stroke="#0d0b08" strokeWidth="0.8" transform="rotate(18 24 4)" />
        </svg>
      )}
      <span className="logo-canlubang" style={compact ? { fontSize: '.7rem' } : undefined}>CANLUBANG</span>
      <span className="logo-dead">DEAD</span><span className="logo-stock">STOCK</span>
    </button>
  );
}
