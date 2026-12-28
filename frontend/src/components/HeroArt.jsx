// Oversized desk scene for the home hero. Light comes from the top left.
// Each group drops in once on load; see .drop in globals.css.
// Layers drift with the pointer through --mx / --my, set by the hero section.
function Layer({ delay, depth, children }) {
  return (
    <g style={{ transform: `translate(calc(var(--mx, 0) * ${depth}px), calc(var(--my, 0) * ${depth}px))`, transition: 'transform 0.35s ease-out' }}>
      <g className="drop" style={{ animationDelay: `${delay}ms` }}>{children}</g>
    </g>
  )
}

export default function HeroArt({ className = '' }) {
  return (
    <svg viewBox="0 0 680 600" className={`overflow-visible ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="ruler" x2="0" y2="1"><stop stopColor="#6d9bff" /><stop offset="1" stopColor="#2f62dd" /></linearGradient>
        <linearGradient id="cover" x2="1" y2="1"><stop stopColor="#ffd968" /><stop offset="1" stopColor="#f2a300" /></linearGradient>
        <linearGradient id="note" x2="1" y2="1"><stop stopColor="#ffc2d5" /><stop offset="1" stopColor="#ff86ab" /></linearGradient>
      </defs>

      {/* Ruler */}
      <Layer delay={0} depth={12}>
        <g transform="rotate(-24 200 180)">
          <rect x="48" y="112" width="440" height="78" rx="10" fill="#23161a" opacity=".3" transform="translate(8 12)" />
          <rect x="48" y="112" width="440" height="78" rx="10" fill="url(#ruler)" />
          <rect x="48" y="112" width="440" height="16" rx="8" fill="#a9c6ff" />
          {Array.from({ length: 20 }, (_, i) => (
            <path key={i} d={`M${72 + i * 21} 190v-${i % 5 === 0 ? 34 : 18}`} stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          ))}
        </g>
      </Layer>

      {/* Notebook */}
      <Layer delay={110} depth={20}>
        <g transform="rotate(9 400 320)">
          <rect x="270" y="142" width="276" height="356" rx="18" fill="#23161a" opacity=".3" transform="translate(14 18)" />
          <rect x="282" y="150" width="272" height="350" rx="14" fill="#fff" stroke="#d8ced1" />
          <path d="M546 170v318M539 170v318" stroke="#e4dcde" strokeWidth="2" />
          <rect x="266" y="140" width="272" height="350" rx="18" fill="url(#cover)" />
          <path d="M284 140h34v350h-34a18 18 0 0 1-18-18V158a18 18 0 0 1 18-18z" fill="#c47d00" />
          <path d="M318 140h202a18 18 0 0 1 18 18v10H318z" fill="#ffe59a" />
          <rect x="350" y="200" width="158" height="104" rx="10" fill="#fff" />
          <path d="M370 232h118M370 254h118M370 276h72" stroke="#bfe0f7" strokeWidth="6" strokeLinecap="round" />
          <rect x="478" y="140" width="20" height="350" fill="#c8202f" />
        </g>
      </Layer>

      {/* Sticky note */}
      <Layer delay={220} depth={34}>
        <g transform="rotate(-10 170 420)">
          <path d="M92 344h150v150H92z" fill="#23161a" opacity=".3" transform="translate(9 12)" />
          <path d="M92 344h150v112l-38 38H92z" fill="url(#note)" />
          <path d="M242 456l-38 38v-38z" fill="#d95c84" />
          <path d="M118 384h94M118 410h94M118 436h56" stroke="#74101f" strokeWidth="6" strokeLinecap="round" />
        </g>
      </Layer>

      {/* Pencil and the line it has drawn */}
      <path className="scribble" pathLength="1" d="M66 556c54-46 84 26 132-8s70-42 98-6 66 22 92-4"
        fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
      <Layer delay={330} depth={0}>
        <g transform="translate(388 538) rotate(39)">
          <path d="M-30-74h60v-338h-60z" fill="#23161a" opacity=".3" transform="translate(16 6)" />
          <path d="M-30-74h20v-338h-20z" fill="#5fd0c4" />
          <path d="M-10-74h22v-338h-22z" fill="#2aa79a" />
          <path d="M12-74h18v-338H12z" fill="#17786e" />
          <path d="M-30-74L0 0l30-74c-7-9-13-9-19 0-7-9-15-9-22 0-6-9-12-9-19 0z" fill="#ffe3b3" />
          <path d="M-10-25L0 0l10-25z" fill="#23161a" />
          <rect x="-32" y="-442" width="64" height="34" fill="#cfd5dc" />
          <path d="M-32-434h64M-32-420h64" stroke="#98a2ad" strokeWidth="4" />
          <path d="M-30-442v-26a18 18 0 0 1 18-18h24a18 18 0 0 1 18 18v26z" fill="#ffb3c8" />
        </g>
      </Layer>

      {/* Eraser */}
      <Layer delay={430} depth={28}>
        <g transform="rotate(14 540 520)">
          <rect x="482" y="488" width="128" height="62" rx="12" fill="#23161a" opacity=".3" transform="translate(8 10)" />
          <rect x="482" y="488" width="128" height="62" rx="12" fill="#fff" stroke="#d8ced1" />
          <path d="M520 488h78a12 12 0 0 1 12 12v38a12 12 0 0 1-12 12h-78z" fill="#2f62dd" />
          <path d="M520 488h78a12 12 0 0 1 12 12v4h-90z" fill="#6d9bff" />
        </g>
      </Layer>

      {/* Paper clip */}
      <Layer delay={500} depth={44}>
        <path transform="translate(560 96) rotate(28)" d="M0 26v62a19 19 0 0 0 38 0V16a27 27 0 0 0-54 0v78"
          fill="none" stroke="#8fb3ff" strokeWidth="9" strokeLinecap="round" />
      </Layer>
    </svg>
  )
}
