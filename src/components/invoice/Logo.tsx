export function Logo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="PIE Solar logo">
      <circle cx="24" cy="24" r="9" fill="var(--brand-green)" />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI) / 4;
        const x1 = 24 + Math.cos(a) * 13;
        const y1 = 24 + Math.sin(a) * 13;
        const x2 = 24 + Math.cos(a) * 18;
        const y2 = 24 + Math.sin(a) * 18;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="var(--brand-green)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        );
      })}
      <rect x="34" y="34" width="24" height="26" rx="3" fill="var(--brand-blue)" />
      <rect x="42" y="30" width="8" height="4" rx="1.5" fill="var(--brand-blue)" />
      <path d="M47 39l-6 10h5l-1 8 7-11h-5z" fill="#fff" />
    </svg>
  );
}
