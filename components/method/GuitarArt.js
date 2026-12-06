// Original decorative guitar illustration for the Method Course hero.
// Drawn here as SVG; not copied from a book or stock image.
export default function GuitarArt() {
  return (
    <svg className="mGuitarArt" viewBox="0 0 280 140" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="gdSunburst" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffd36a" />
          <stop offset="45%" stopColor="#e07a2f" />
          <stop offset="100%" stopColor="#5a1c10" />
        </linearGradient>
        <linearGradient id="gdNeck" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3a2414" />
          <stop offset="100%" stopColor="#7a4a22" />
        </linearGradient>
        <filter id="gdGlow" x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="2.2" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      {/* body */}
      <ellipse cx="86" cy="78" rx="52" ry="38" fill="url(#gdSunburst)" stroke="#f0d37a" strokeWidth="1.5" />
      <ellipse cx="128" cy="68" rx="36" ry="28" fill="url(#gdSunburst)" stroke="#f0d37a" strokeWidth="1.2" />
      <ellipse cx="86" cy="78" rx="16" ry="16" fill="#1a1008" stroke="#ffc65c" strokeWidth="2" />
      <circle cx="86" cy="78" r="6" fill="#0b0a07" />
      {/* pickguard hint */}
      <path d="M104 70c8 6 10 18 4 26-10 4-24 2-32-6 2-10 14-20 28-20z" fill="#1c120c" opacity="0.45" />
      {/* neck + headstock */}
      <rect x="160" y="58" width="86" height="14" rx="2" fill="url(#gdNeck)" />
      <path d="M246 54 h22 l6 8-6 10H246z" fill="#2a1a0e" stroke="#f0d37a" strokeWidth="1" />
      {[0, 1, 2].map(function (i) {
        return <circle key={'p' + i} cx={252 + (i % 2) * 8} cy={60 + i * 5} r="1.6" fill="#c5d0da" />;
      })}
      {/* colorful strings */}
      {['#ff7a7a', '#ffb347', '#ffe066', '#5ee6a8', '#6fb7ff', '#d08cff'].map(function (c, i) {
        const y = 61 + i * 1.9;
        return <line key={c} x1="40" y1={78 - 8 + i * 2.6} x2="252" y2={y} stroke={c} strokeWidth="1.35" filter="url(#gdGlow)" />;
      })}
      {/* pickup */}
      <rect x="118" y="62" width="16" height="16" rx="3" fill="#1a1a1a" stroke="#c5d0da" strokeWidth="0.8" />
      {/* floating pick */}
      <path d="M28 28 L44 36 L38 58 L18 58 L12 36 Z" fill="#ff5f8a" stroke="#ffe6f0" strokeWidth="1.2" transform="rotate(-18 28 42)" />
    </svg>
  );
}
