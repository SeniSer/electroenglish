import { crew } from '../data/crew.js'

// The crew, drawn as jointed figures: the head, the clothes and the tools
// belong to a person, the arms follow a pose. A figure stands on y = 226 in a
// 160 x 226 box. The animations are in the "crew" part of styles.css.

const LOOKS = {
  timur: { skin: '#E9B48C', shade: '#D4966B', hair: '#33263A', helmet: '#F0B541', helmetShade: '#D5942A', top: '#4F6BDB', topShade: '#3A52BE', legs: '#3A52BE', glove: '#F6E3BC', chest: 36 },
  aru: { skin: '#F2C6A0', shade: '#DDA57B', hair: '#2B2540', top: '#8A73E0', topShade: '#6650C2', legs: '#4A4F86', chest: 32 },
  dana: { skin: '#F0BE97', shade: '#D99E73', hair: '#8A4B32', helmet: '#7C66D6', helmetShade: '#6650C2', top: '#F0B541', topShade: '#D5942A', legs: '#5560A8', glove: '#F6E3BC', chest: 32 },
  bolat: { skin: '#E3AC82', shade: '#CB8D62', hair: '#A6A7BC', helmet: '#FFFFFF', helmetShade: '#B4BADC', top: '#7E8BD6', topShade: '#626FBE', legs: '#4A4F86', glove: '#F6E3BC', chest: 41 },
}

// On site everyone wears a helmet and gloves, the dispatcher too.
const SITE_LOOKS = {
  ...LOOKS,
  aru: { ...LOOKS.aru, helmet: '#5F78E6', helmetShade: '#3A52BE', glove: '#F6E3BC' },
}

const INK = '#262A4F'
const SHOULDER_Y = 134
const UPPER = 27
const LOWER = 27

// Hands: where they are, what they show, and which way they turn.
const POSES = {
  stand: { left: { x: 31, y: 174, tool: true }, right: { x: 128, y: 174 } },
  wave: { left: { x: 31, y: 174, tool: true }, right: { x: 147, y: 96, hand: 'open', turn: 12 } },
  thumbs: { left: { x: 31, y: 174, tool: true }, right: { x: 139, y: 124, hand: 'thumb', turn: 6 } },
  cheer: { left: { x: 14, y: 92, hand: 'open', turn: -14 }, right: { x: 146, y: 92, hand: 'open', turn: 14 } },
  explain: { left: { x: 14, y: 146, hand: 'open', turn: -52 }, right: { x: 146, y: 146, hand: 'open', turn: 52 } },
}

// The elbow of an arm with two equal parts; `side` is -1 for the left arm.
const elbowOf = (from, to, side) => {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const reach = Math.hypot(dx, dy) || 1
  const out = Math.sqrt(Math.max(0, ((UPPER + LOWER) / 2) ** 2 - (reach / 2) ** 2))
  // Bend away from the body: outwards, or down when the hand is far to the side.
  const nx = -dy / reach
  const ny = dx / reach
  const flip = nx * side + ny * .6 >= 0 ? 1 : -1
  return { x: from.x + dx / 2 + nx * out * flip, y: from.y + dy / 2 + ny * out * flip }
}

const Hand = ({ kind = 'fist', color, side }) => {
  const line = { fill: 'none', stroke: INK, strokeOpacity: .3, strokeWidth: 1.8, strokeLinecap: 'round' }
  if (kind === 'thumb') {
    return (
      <g transform={`scale(${-side * 1.25} 1.25)`}>
        <path d="M-2 -5C-3 -11 -2 -16 1 -20C4 -23 9 -21 8.5 -16L7 -6Z" fill={color} />
        <rect x="-11" y="-8" width="23" height="21" rx="8" fill={color} />
        <path d="M-11 -1.500H0M-10.5 4H0M-9 9H-1" {...line} />
        <path d="M-1 -6C2 -4 5 -4 7 -6" {...line} />
      </g>
    )
  }
  if (kind === 'open') {
    return (
      <g transform={`scale(${side} 1)`}>
        <g stroke={color} strokeWidth="6.6" strokeLinecap="round">
          <path d="M-7 -5L-9 -14M-2 -7L-2.5 -18M3.5 -6L5 -16M8 -2L11.5 -10M-8 3L-15 -2" />
        </g>
        <circle r="10.5" fill={color} />
      </g>
    )
  }
  return <><circle r="11" fill={color} /><path d="M-5 5.500V1M0 6.500V2M5 5.500V1" {...line} /></>
}

const Arm = ({ look, side, hand, children }) => {
  const from = { x: 80 + side * (look.chest - 5), y: SHOULDER_Y }
  const elbow = elbowOf(from, hand, side)
  const name = side < 0 ? 'left' : 'right'
  return (
    <g className={`arm ${name}`} style={{ transformOrigin: `${from.x}px ${from.y}px` }} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${from.x} ${from.y}L${elbow.x} ${elbow.y}`} stroke={look.topShade} strokeWidth="18" />
      <g className="forearm" style={{ transformOrigin: `${elbow.x}px ${elbow.y}px` }}>
        <path d={`M${elbow.x} ${elbow.y}L${hand.x} ${hand.y}`} stroke={look.topShade} strokeWidth="17" />
        {children}
        <g transform={`translate(${hand.x} ${hand.y}) rotate(${hand.turn || 0})`}>
          <Hand kind={hand.hand} color={look.glove || look.skin} side={side} />
        </g>
      </g>
    </g>
  )
}

// What each person carries in the left hand when it hangs down.
const Tool = ({ who }) => {
  if (who === 'timur') return <g transform="translate(31 174) rotate(14)"><rect x="-3.5" y="-6" width="7" height="34" rx="3" fill="#B9C0E4" /><path d="M-9 34A9.5 9.5 0 1 0 9 34L4.5 30V36H-4.500V30Z" transform="rotate(180 0 33)" fill="#B9C0E4" /></g>
  if (who === 'aru') return <g transform="translate(27 178) rotate(-8)"><rect x="-15" y="-15" width="30" height="40" rx="4" fill={INK} /><rect x="-11.5" y="-11" width="23" height="32" rx="2" fill="#DCE4FF" /><path d="M0 -8V-2M-8 -2H8M-6 -2V6M0 -2V6M6 -2V6" stroke="#3A52BE" strokeWidth="1.8" fill="none" /><circle cx="-6" cy="9" r="2.5" fill="#E3A93A" /><circle cx="0" cy="9" r="2.5" fill="#E3A93A" /><circle cx="6" cy="9" r="2.5" fill="#B9B8D3" /></g>
  if (who === 'dana') return <g transform="translate(29 180) rotate(-6)"><path d="M-5 22C-8 40 8 44 14 32" stroke="#A23A49" strokeWidth="2.5" fill="none" strokeLinecap="round" /><rect x="-13" y="-16" width="26" height="40" rx="5" fill="#3A52BE" /><rect x="-9" y="-12" width="18" height="11" rx="2" fill="#DDF1E4" /><path d="M-5 -4L2 -9" stroke={INK} strokeWidth="1.8" strokeLinecap="round" /><circle cy="12" r="6.5" fill="#E8EDFB" /><path d="M0 12L3 8" stroke={INK} strokeWidth="2" strokeLinecap="round" /></g>
  return <g transform="translate(31 172) rotate(24)"><rect x="-7" y="-30" width="14" height="62" rx="4" fill="#E8EDFB" /><ellipse cy="-29" rx="7" ry="3.5" fill="#B9C0E4" /><rect x="-7" y="14" width="14" height="5" fill="#A23A49" /></g>
}

const Mouth = ({ mood }) => {
  if (mood === 'happy') return <><path d="M66 98H94C94 108 88 114 80 114S66 108 66 98Z" fill="#6B2438" /><path d="M68.5 98H91.500V101.500H68.500Z" fill="#FFFFFF" /><path d="M73 110.500C76 107.5 84 107.5 87 110.500C85 113 75 113 73 110.500Z" fill="#E77C84" /></>
  if (mood === 'effort') return <><rect x="70" y="100" width="20" height="8.5" rx="4" fill="#FFFFFF" stroke="#6B2438" strokeWidth="2.2" /><path d="M77 100V108.500M83 100V108.5" stroke="#6B2438" strokeWidth="1.5" /></>
  if (mood === 'kind') return <path d="M71 104C76 107 85 107 90 101.5" fill="none" stroke="#6B2438" strokeWidth="3.2" strokeLinecap="round" />
  return <path d="M69 100C73 108 87 108 91 100" fill="none" stroke="#6B2438" strokeWidth="3.2" strokeLinecap="round" />
}

const Eyes = ({ mood, brow }) => {
  const lift = mood === 'effort' ? 4 : mood === 'happy' ? -2 : 0
  return (
    <>
      <g className="eyes">
        <ellipse cx="65" cy="83" rx="8" ry="9.5" fill="#FFFFFF" /><ellipse cx="95" cy="83" rx="8" ry="9.5" fill="#FFFFFF" />
        <g className="pupils">
          <circle cx="66" cy="84" r="5" fill={INK} /><circle cx="94" cy="84" r="5" fill={INK} />
          <circle cx="68" cy="81.8" r="1.7" fill="#FFFFFF" /><circle cx="96" cy="81.8" r="1.7" fill="#FFFFFF" />
        </g>
      </g>
      <path transform={`translate(0 ${lift})`} d={mood === 'effort' ? 'M57 68.5L72 69.5M103 68.5L88 69.5' : mood === 'kind' ? 'M57 71L71 66M103 71L89 66' : 'M57 70C61 66 67 66 71 68M103 70C99 66 93 66 89 68'}
        fill="none" stroke={brow} strokeWidth="4" strokeLinecap="round" />
    </>
  )
}

const Helmet = ({ look }) => (
  <>
    <path d="M42 62C42 36 57 20 80 20S118 36 118 62Z" fill={look.helmet} stroke={look.helmetShade} strokeWidth="2" />
    <path d="M99 25.500C111 32 118 45 118 62H104C105 47 104 34 99 25.500Z" fill={look.helmetShade} />
    <path d="M72 21C72 17 75 15 80 15S88 17 88 21L90 50H70Z" fill={look.helmetShade} />
    <rect x="35" y="57" width="90" height="10" rx="5" fill={look.helmetShade} />
    <path d="M82 30L74 42H80L77 51L87 38H81Z" fill={look.helmet === '#FFFFFF' ? '#3A52BE' : '#FFFFFF'} />
  </>
)

const Head = ({ who, look, mood }) => (
  <g className="head">
    {who === 'aru' && <path d="M38 78C34 40 54 24 80 24S126 40 122 78C123 96 122 108 117 116H43C38 108 37 96 38 78Z" fill={look.hair} />}
    {who === 'dana' && <path d="M108 74C126 76 130 96 124 116C121 128 126 134 130 137C116 142 106 130 107 114Z" fill={look.hair} />}
    <circle cx="43" cy="86" r="8" fill={look.shade} /><circle cx="117" cy="86" r="8" fill={look.shade} />
    <path d="M44 72C44 50 58 42 80 42S116 50 116 72V86C116 108 100 121 80 121S44 108 44 86Z" fill={look.skin} />
    <circle cx="55" cy="98" r="6" fill="#E77C84" opacity=".35" /><circle cx="105" cy="98" r="6" fill="#E77C84" opacity=".35" />
    <Eyes mood={mood} brow={look.hair} />
    <path d="M78 90C76 95 79 97 83 95.5" fill="none" stroke={look.shade} strokeWidth="3" strokeLinecap="round" />
    <Mouth mood={mood} />
    {who === 'bolat' && <path d="M80 97C74 92 64 94 58 103C66 106 75 105 80 101C85 105 94 106 102 103C96 94 86 92 80 97Z" fill={look.hair} />}
    {who === 'timur' && <path d="M45 68V88C47 106 60 118 72 121M115 68V88C113 106 100 118 88 121" fill="none" stroke={INK} strokeWidth="3" />}
    {who === 'timur' && <rect x="71" y="117" width="18" height="7" rx="3.5" fill={INK} />}
    {who === 'dana' && <path d="M45 72V88M54 72H72C76 72 77 75 77 80C77 89 72 94 65 94S53 89 53 80V73M106 72H88C84 72 83 75 83 80C83 89 88 94 95 94S107 89 107 80V73M77 79C79 77 81 77 83 79M53 78L45 76M107 78L115 76" fill="none" stroke="#3A52BE" strokeWidth="3" strokeLinecap="round" />}
    {who === 'dana' && <path d="M46 66C50 74 56 72 60 66Z" fill={look.hair} />}
    {who === 'aru' && (
      <>
        <path d="M43 76C42 50 58 38 82 38C104 38 118 52 117 76C108 70 101 62 97 53C84 65 62 68 43 76Z" fill={look.hair} />
        {!look.helmet && <path d="M38 82C36 42 56 22 80 22S124 42 122 82" fill="none" stroke="#E3A93A" strokeWidth="5" />}
        <rect x="31" y="76" width="14" height="24" rx="7" fill="#E3A93A" /><rect x="115" y="76" width="14" height="24" rx="7" fill="#E3A93A" />
        <path d="M38 98C40 112 52 116 62 113" fill="none" stroke="#E3A93A" strokeWidth="3" strokeLinecap="round" /><circle cx="64" cy="112" r="4" fill={INK} />
      </>
    )}
    {look.helmet && <Helmet look={look} />}
  </g>
)

const Body = ({ who, look }) => {
  const l = 80 - look.chest
  const r = 80 + look.chest
  const reflect = { fill: 'none', stroke: '#F4F2FF', strokeWidth: 6 }
  return (
    <>
      <path d="M58 178H78V216H58ZM82 178H102V216H82Z" fill={look.legs} />
      <path d="M50 226C50 216 56 211 64 211H79V226ZM110 226C110 216 104 211 96 211H81V226Z" fill={INK} />
      <path d={`M${l} 140C${l} 126 ${l + 10} 119 ${l + 22} 119H${r - 22}C${r - 10} 119 ${r} 126 ${r} 140L${r - 5} 186H${l + 5}Z`} fill={look.top} />
      <path d="M66 119H94C93 128 87 132 80 132S67 128 66 119Z" fill={look.shade} />
      {who === 'timur' && <><path d={`M56 120L70 158M104 120L90 158M${l + 5} 166H${r - 5}`} fill="none" stroke="#F0B541" strokeWidth="6.5" /><circle cx="80" cy="166" r="7" fill="none" stroke="#F4F2FF" strokeWidth="4" /></>}
      {who === 'dana' && <><path d="M72 131L80 142L88 131V186H72Z" fill="#F4F2FF" /><path d={`M${l + 3} 164H72M88 164H${r - 3}M59 120V164M101 120V164`} {...reflect} /></>}
      {who === 'bolat' && <><path d="M68 126L80 146L92 126" fill="#F4F2FF" /><path d="M77 134H83L85 158L80 165L75 158Z" fill="#A23A49" /><path d={`M${l + 4} 172H${r - 4}`} {...reflect} /></>}
      {who === 'aru' && <><path d="M66 121L80 156L94 121" fill="none" stroke="#E3A93A" strokeWidth="3" /><rect x="71" y="154" width="18" height="22" rx="3" fill="#F4F2FF" /><circle cx="80" cy="162" r="4" fill={look.topShade} /><path d="M75 171H85" stroke={look.topShade} strokeWidth="2" /></>}
    </>
  )
}

// The figure alone, for use inside another drawing. `hands` overrides a pose.
// `behindHands` is drawn over the body but under the arms. `onSite` adds the
// protective equipment.
export const Figure = ({ who, pose = 'stand', hands = POSES[pose], mood = 'smile', onSite = false, behindHands }) => {
  const look = (onSite ? SITE_LOOKS : LOOKS)[who]
  return (
    <g className={`figure ${pose}`}>
      <Body who={who} look={look} />
      <Head who={who} look={look} mood={mood} />
      {behindHands}
      <Arm look={look} side={-1} hand={hands.left}>{hands.left.tool && <Tool who={who} />}</Arm>
      <Arm look={look} side={1} hand={hands.right} />
    </g>
  )
}

// One person as a picture. It is decorative: the words are always next to it.
export const Engineer = ({ who, pose, mood, size = 110, className = '' }) => (
  <svg className={`engineer ${className}`} viewBox="0 0 160 226" style={{ '--w': `${size}px` }} aria-hidden="true">
    <Figure who={who} pose={pose} mood={mood} />
  </svg>
)

// A person who says something.
export const Says = ({ who, pose, mood, size = 96, children, className = '', ...rest }) => (
  <div className={`says ${className}`} {...rest}>
    <Engineer who={who} pose={pose} mood={mood} size={size} className="pop" />
    <div className="bubble"><p className="speaker">{crew[who].name}, {crew[who].role}</p>{children}</div>
  </div>
)
