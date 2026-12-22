// Figure 1 of Module 6: a 110/10 kV substation, drawn as a single-line diagram.
export const SingleLineDiagram = () => (
  <svg viewBox="0 0 340 430" width="100%" role="img"
    aria-label="Single-line diagram of a 110/10 kV substation: 110 kV line, disconnector QS1, circuit breaker QF1, transformer T1 16 MVA, circuit breaker QF2, 10 kV busbar and feeders F1 to F4"
    style={{ display: 'block', fontFamily: 'Golos Text, sans-serif' }}>
    <g stroke="#161A4A" strokeWidth="2.5" fill="none">
      <path d="M150 34V64M150 64L166 88M150 92V118M150 136V160M150 220V244M150 262V290" />
      <rect x="141" y="118" width="18" height="18" fill="#fff" />
      <circle cx="150" cy="178" r="18" /><circle cx="150" cy="202" r="18" />
      <rect x="141" y="244" width="18" height="18" fill="#fff" />
      <path d="M30 292H310" strokeWidth="6" />
      <path d="M60 292V318M60 336V372M130 292V318M130 336V372M200 292V318M200 336V372M270 292V318M270 336V372" />
      <path d="M54 366l6 8 6-8M124 366l6 8 6-8M194 366l6 8 6-8M264 366l6 8 6-8" />
      {[52, 122, 192, 262].map((x) => <rect key={x} x={x} y="318" width="16" height="18" fill="#fff" />)}
    </g>
    <g fill="#161A4A" fontSize="13">
      <text x="150" y="22" textAnchor="middle">110 kV overhead line</text>
      <text x="176" y="82">QS1</text><text x="168" y="132">QF1</text>
      <text x="176" y="194">T1  16 MVA</text><text x="176" y="210" fill="#474C78">110/10 kV</text>
      <text x="168" y="258">QF2</text>
      <text x="314" y="284" textAnchor="end" fill="#474C78">10 kV busbar</text>
      {[['F1', 60, 'homes'], ['F2', 130, 'pumping st.'], ['F3', 200, 'industry'], ['F4', 270, 'reserve']].map(([f, x, w]) => (
        <g key={f}><text x={x} y="394" textAnchor="middle">{f}</text><text x={x} y="412" textAnchor="middle" fill="#474C78" fontSize="11">{w}</text></g>
      ))}
    </g>
  </svg>
)
