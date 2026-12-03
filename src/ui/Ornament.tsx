/** Ornamen bintang geometris Islami yang berputar pelan. */
export default function Ornament({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="0.6">
      <g className="animate-spin-slow" style={{ transformOrigin: '100px 100px' }}>
        <circle cx="100" cy="100" r="97" strokeDasharray="1.5 4" />
        <rect x="30" y="30" width="140" height="140" />
        <rect x="30" y="30" width="140" height="140" transform="rotate(45 100 100)" />
      </g>
      <g className="animate-spin-rev" style={{ transformOrigin: '100px 100px' }}>
        <circle cx="100" cy="100" r="72" />
        <rect x="55" y="55" width="90" height="90" />
        <rect x="55" y="55" width="90" height="90" transform="rotate(45 100 100)" />
      </g>
    </svg>
  );
}
