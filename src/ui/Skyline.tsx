const minaret = (c: number, h: number) => (
  <g key={`m${c}`}>
    <rect x={c - 8} y={200 - h} width="16" height={h} />
    <rect x={c - 12} y={200 - h + 24} width="24" height="6" />
    <path d={`M${c - 10} ${200 - h} L${c + 10} ${200 - h} L${c} ${200 - h - 34}Z`} />
    <circle cx={c} cy={200 - h - 38} r="3" />
  </g>
);

const dome = (c: number, r: number, base: number) => (
  <g key={`d${c}${base}`}>
    <path d={`M${c - r} ${base} A${r} ${r} 0 0 1 ${c + r} ${base}Z`} />
    <rect x={c - 1.5} y={base - r - 12} width="3" height="12" />
  </g>
);

const stars = [
  [6, 12], [14, 30], [22, 8], [31, 22], [40, 10], [52, 26], [61, 9], [70, 20], [79, 7], [88, 24], [94, 12], [47, 6], [10, 44], [84, 40],
];

/** Siluet masjid lebar + bintang berkelip untuk dasar hero. */
export default function Skyline() {
  return (
    <>
      {stars.map(([x, y], i) => (
        <span
          key={i}
          className="absolute h-1 w-1 animate-twinkle rounded-full bg-gold-200"
          style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i % 7) * 0.5}s` }}
        />
      ))}
      <svg viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" aria-hidden className="absolute inset-x-0 bottom-0 h-40 w-full text-primary-900 sm:h-56">
        <g fill="currentColor">
          {/* masjid utama */}
          <rect x="560" y="132" width="320" height="70" />
          <path d="M630 132A90 90 0 0 1 810 132Z" />
          <rect x="718" y="26" width="4" height="16" />
          <circle cx="720" cy="22" r="6" className="text-gold-400" />
          {dome(590, 30, 140)}
          {dome(850, 30, 140)}
          {minaret(520, 150)}
          {minaret(920, 150)}
          {minaret(360, 100)}
          {minaret(1080, 100)}
          {/* kelompok kiri & kanan */}
          <rect x="130" y="150" width="150" height="55" />
          {dome(205, 40, 150)}
          <rect x="1160" y="150" width="150" height="55" />
          {dome(1235, 40, 150)}
          <rect x="30" y="170" width="70" height="40" />
          <rect x="1350" y="170" width="70" height="40" />
        </g>
        <path fill="currentColor" className="text-primary-800" fillOpacity=".5" d="M0 180C260 150 520 200 760 175s460-32 680-8V220H0Z" />
      </svg>
    </>
  );
}
