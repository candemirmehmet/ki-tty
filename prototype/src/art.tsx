// Simple, original vector artwork for the prototype.
export function AppleSvg({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.1} viewBox="0 0 40 44" aria-hidden="true">
      <defs>
        <radialGradient id="appleFill" cx="35%" cy="35%" r="70%">
          <stop offset="0" stopColor="#FF7B6B" />
          <stop offset="1" stopColor="#D92F2F" />
        </radialGradient>
      </defs>
      <path d="M20 13 C10 5 0 13 2 25 C4 37 12 43 20 41 C28 43 36 37 38 25 C40 13 30 5 20 13 Z" fill="url(#appleFill)" />
      <rect x="18.5" y="4" width="3" height="10" rx="1.5" fill="#7A4A21" />
      <ellipse cx="27" cy="8" rx="7" ry="3.5" fill="#5DBB46" transform="rotate(-25 27 8)" />
      <ellipse cx="12" cy="20" rx="4" ry="6" fill="#fff" opacity="0.45" transform="rotate(20 12 20)" />
    </svg>
  );
}

export function BasketSvg() {
  return (
    <svg viewBox="0 0 200 80" width="100%" aria-hidden="true">
      <path d="M8 14 L192 14 L172 76 L28 76 Z" fill="#D99A55" />
      {[40, 70, 100, 130, 160].map((x) => (
        <line key={x} x1={x} y1="16" x2={x - (x - 100) * 0.12} y2="74" stroke="#B8763A" strokeWidth="4" />
      ))}
      <line x1="16" y1="38" x2="184" y2="38" stroke="#B8763A" strokeWidth="4" />
      <line x1="22" y1="58" x2="178" y2="58" stroke="#B8763A" strokeWidth="4" />
      <rect x="2" y="6" width="196" height="14" rx="7" fill="#A8692E" />
    </svg>
  );
}

export function FishSvg() {
  return (
    <svg width="64" height="36" viewBox="0 0 60 34" aria-hidden="true">
      <polygon points="42,17 58,4 58,30" fill="#3A9AD9" />
      <ellipse cx="25" cy="17" rx="21" ry="12.5" fill="#5BB8F0" />
      <path d="M22 6 Q28 0 33 6" fill="#3A9AD9" />
      <circle cx="14" cy="14" r="3.4" fill="#fff" />
      <circle cx="13.4" cy="14" r="1.8" fill="#1d2b3a" />
      <path d="M8 20 Q11 23 14 20" stroke="#1d2b3a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M28 10 Q32 17 28 24" stroke="#fff" strokeWidth="1.5" fill="none" opacity="0.6" />
    </svg>
  );
}

export function PlateSvg() {
  return (
    <svg viewBox="0 0 300 70" width="100%" aria-hidden="true">
      <ellipse cx="150" cy="40" rx="142" ry="27" fill="#fff" stroke="#9CC9E8" strokeWidth="6" />
      <ellipse cx="150" cy="40" rx="98" ry="16" fill="#F1F8FF" />
    </svg>
  );
}
