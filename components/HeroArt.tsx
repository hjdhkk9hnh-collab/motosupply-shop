export default function HeroArt({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 440 380" role="img" aria-label={label} className="h-auto w-full max-h-[420px]">
      <g fill="none" stroke="#6C727B" strokeWidth="1.5">
        <circle cx="190" cy="190" r="130" /><circle cx="190" cy="190" r="104" strokeDasharray="3 6" /><circle cx="190" cy="190" r="46" /><circle cx="190" cy="190" r="22" />
        {[[224, 190], [207, 219.4], [173, 219.4], [156, 190], [173, 160.6], [207, 160.6]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" />)}
        <path d="M60 190H20M320 190H360" strokeDasharray="6 4" /><path d="M60 336v18M320 336v18M60 345H172M208 345H320" />
      </g>
      <text x="190" y="350" fill="#9AA0A8" fontFamily="IBM Plex Mono, monospace" fontSize="14" textAnchor="middle">Ø</text>
      <path d="M286.4 75.1A150 150 0 0 1 337.7 163.9L367.3 158.7A180 180 0 0 0 305.7 52.1Z" fill="rgba(214,0,28,.25)" stroke="#FF2A44" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M302 125L322 114" stroke="#FF2A44" strokeWidth="1.5" strokeDasharray="4 4" fill="none" />
      <g stroke="#FF2A44" strokeWidth="1.5" fill="none"><path d="M79 89L98 98" /><path d="M394 66L345 96" /><path d="M68 290L168 222" /></g>
      <g fill="#FF2A44"><circle cx="70" cy="80" r="12" /><circle cx="405" cy="60" r="12" /><circle cx="60" cy="298" r="12" /></g>
      <g fill="#0B0C0E" fontFamily="IBM Plex Mono, monospace" fontSize="13" fontWeight="600" textAnchor="middle"><text x="70" y="85">1</text><text x="405" y="65">2</text><text x="60" y="303">3</text></g>
    </svg>
  );
}
