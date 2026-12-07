export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="pc-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7C3AED" />
          <stop offset="0.55" stopColor="#1D4ED8" />
          <stop offset="1" stopColor="#06B6D4" />
        </linearGradient>
        <filter id="pc-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="17" fill="#0B0B14" />
      <rect x="2" y="2" width="60" height="60" rx="17" fill="none" stroke="url(#pc-g)" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="19" fill="none" stroke="url(#pc-g)" strokeOpacity="0.25" strokeWidth="1.5" />
      <path
        d="M11 34h9l5-13 8 24 6-17 4 6h10"
        fill="none"
        stroke="url(#pc-g)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#pc-glow)"
      />
    </svg>
  );
}
