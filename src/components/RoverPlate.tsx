import Link from 'next/link'
import { ArrowUpRight } from './icons'

const ink = '#0f1e33'
const alloy = '#d3dfe8'
const enamel = '#fbfdff'
const amber = '#f5b700'
const studs = [[-112,-90], [112,-90], [-112,90], [112,90]] as const
const repeat = (count: number) => Array.from({ length: count }, (_, i) => i)

// Parallel projection: both deck axes have the same scale, with Z vertical.
function at(x: number, y: number, z: number) {
  return `translate(${340 + (x - y) * .87} ${300 + (x + y) * .43 - z})`
}
const flat = 'matrix(.87 .43 -.87 .43 0 0)'
const side = 'matrix(-.87 .43 0 1 0 0)'
const front = 'matrix(.87 .43 0 1 0 0)'

function Wheel() {
  return (
    <g id="drive-wheel" strokeWidth="1.6">
      <g transform={side}>
        <circle cx="50" cy="-43" r="59" fill={ink} />
        <path d="M-39 -44 L11 -87 A59 59 0 0 1 89 1 L39 44Z" fill={ink} />
        {repeat(16).map(i => {
          const a = (i * 11.25 + 234) * Math.PI / 180
          const x = 59 * Math.cos(a), y = 59 * Math.sin(a)
          return <path key={i} d={`M${x} ${y} l19 -16 9 -2 22 -25`} stroke="#75879c" strokeWidth="4" fill="none" />
        })}
        <circle r="59" fill="#23364c" strokeWidth="3" />
        <circle r="52" stroke="#708295" fill="none" strokeDasharray="8 2.2" strokeWidth="5" />
        <circle r="44" fill={ink} stroke="#536b83" />
        <circle r="36" fill={alloy} stroke={enamel} strokeWidth="2" />
        <circle r="31" fill={enamel} />
        {repeat(8).map(i => (
          <g key={i} transform={`rotate(${i * 45})`}>
            <path d="M-4 -26 Q0 -28 4 -26 L2 -17 H-2Z" fill={ink} />
            <circle cx="10" cy="-24" r="1.4" fill={ink} />
          </g>
        ))}
        <circle r="14" fill={amber} />
        <path d="M-8 0 -4 -7 H4 L8 0 4 7 H-4Z" fill={alloy} />
        <circle r="3.5" fill={ink} />
      </g>
    </g>
  )
}

function Deck({ top = false }: { top?: boolean }) {
  const outline = 'M-120 -121H120L141 -100V100L120 121H-120L-141 100V-100Z'
  return (
    <g transform={at(0, 0, top ? 78 : 0)}>
      <path d={outline} transform={`translate(0 8) ${flat}`} fill={top ? '#c28a00' : '#75879c'} strokeWidth="3" />
      <g transform={flat}>
        <path d={outline} fill={top ? amber : alloy} strokeWidth="2.8" />
        <path d="M-116 -115H116L135 -96V96L116 115H-116L-135 96V-96Z" fill="none" strokeWidth="1" />
        {studs.map(([x,y]) => (
          <g key={x + ':' + y} transform={`translate(${x} ${y})`}>
            <circle r="7" fill={enamel} />
            <path d="M-4 0H4 M0 -4V4" />
          </g>
        ))}
        {[-1,1].map(s => (
          <g key={s} transform={`scale(${s} 1)`} fill={ink}>
            {repeat(9).map(i => <rect key={i} x="91" y={i*12-50} width="27" height="4" rx="2" />)}
            {[-1,1].map(t => <rect key={t} x="42" y={100*t-3} width="40" height="6" rx="3" />)}
          </g>
        ))}
      </g>
    </g>
  )
}

function Scanner() {
  return (
    <g transform={at(0,0,78)} strokeWidth="2">
      <ellipse rx="71" ry="35" fill="#ab7300" stroke="none" cy="3" />
      <g transform={flat}>
        <rect x="-54" y="-54" width="108" height="108" rx="9" fill={enamel} strokeWidth="3" />
        {studs.map(([x,y]) => <circle key={x + ':' + y} cx={x*.39} cy={y*.48} r="3" fill={ink} />)}
      </g>
      <path d="M-55 -19V-4a55 27 0 0 0 110 0V-19" fill={alloy} />
      <ellipse cy="-19" rx="55" ry="27" fill={enamel} />
      <path d="M-48 -53V-20a48 24 0 0 0 96 0V-53" fill={ink} />
      <path d="M-47 -32a47 23 0 0 0 94 0" stroke="#889cb1" fill="none" />
      <path d="M-33 -29l9 4v14l-9 -4zM-19 -23l3 1v13l-3 -1z" fill={amber} stroke="none" />
      <path d="M-51 -60V-50a51 25 0 0 0 102 0V-60" fill={alloy} />
      <ellipse cy="-60" rx="51" ry="25" fill={enamel} />
      <ellipse cy="-60" rx="41" ry="19" fill="none" strokeWidth="1" />
      <ellipse cy="-60" rx="5" ry="2.5" fill={ink} />
    </g>
  )
}

export function RoverPlate() {
  return (
    <figure className="rover-plate">
      <svg viewBox="0 0 680 490" role="img" aria-labelledby="rover-caption" stroke={ink} strokeWidth="1.8" strokeLinejoin="round">
        <title id="rover-caption">Concept drawing of a differential-drive rover with a LiDAR scanner above the controller and drive wheels.</title>
        <defs>
          <Wheel />
          <pattern id="floor" width="72" height="36" patternUnits="userSpaceOnUse">
            <path d="M0 0L72 36M0 36L72 0" fill="none" stroke="currentColor" strokeWidth=".75" />
          </pattern>
          <radialGradient id="paper-fade">
            <stop offset=".55" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id="floor-edge"><rect width="680" height="490" fill="url(#paper-fade)" stroke="none" /></mask>
        </defs>
        <g opacity=".23" mask="url(#floor-edge)">
          <rect width="680" height="490" fill="url(#floor)" />
        </g>
        <g className="rover-assembly">
          <g className="rover-base">
            <path d="M65 312L312 221L621 357L422 475L342 460Z" fill={ink} opacity=".12" stroke="none" />
            {[-81,81].map(y => <use key={y} href="#drive-wheel" transform={at(-138,y,0)} />)}
            <path d="M119 286L356 401L558 300V342L356 443L119 327Z" fill={ink} />
            <Deck />
            <g transform={at(-84,121,-9)}>
              <g transform={front} fill={alloy}>
                <rect width="168" height="39" rx="4" />
                {repeat(12).map(i => <path key={i} d={`M${45+i*7} 9v21`} strokeWidth="3" />)}
                {[21,147].map(x => <g key={x}><circle cx={x} cy="19" r="13" fill={enamel} /><circle cx={x} cy="19" r="8" fill={ink} /></g>)}
              </g>
            </g>
            {studs.map(([x,y]) => <rect key={x + ':' + y} transform={at(x,y,76)} width="12" x="-6" height="76" rx="3" fill={alloy} />)}
            <g transform={at(0,0,28)}>
              <path d="M-154 -6V15L0 91L154 15V-6Z" fill={enamel} />
              <rect transform={flat} x="-90" y="-90" width="180" height="180" rx="6" fill={ink} />
              <g transform={front}>
                {repeat(4).map(i => <rect key={i} x={-115+i*20} y="93" width="13" height="8" rx="1" fill={ink} />)}
              </g>
              <g transform={flat} fill={alloy} stroke={enamel}>
                <rect x="-42" y="-40" width="78" height="80" rx="5" fill="#52677d" />
                {repeat(8).map(i => <path key={i} d={`M${i*9-35} -40v80`} />)}
                {repeat(6).map(i => <rect key={i} x="-73" y={i*20-50} width="12" height="9" />)}
              </g>
            </g>
            <path d="M185 245Q158 303 221 321T297 327M190 245Q164 299 224 316T297 322" stroke={ink} strokeWidth="4" fill="none" />
            <path d="M185 245Q158 303 221 321T297 327" stroke={amber} strokeWidth="2" fill="none" />
            {[-81,81].map(y => <use key={y} href="#drive-wheel" transform={at(186,y,0)} />)}
          </g>
          <g className="rover-guides" stroke="currentColor" strokeWidth="1.2" strokeDasharray="5 5">
            {studs.map(([x,y]) => <path key={x + ':' + y} transform={at(x,y,78)} d="M0 -58V45" />)}
            <path d="M305 70V165M375 70V165" />
          </g>
          <g className="rover-deck"><Deck top /></g>
          <g className="rover-head"><Scanner /></g>
          <g className="rover-notes" fill="currentColor" stroke="currentColor" strokeWidth="1.2">
            <g className="rover-head">
              <path d="M377 147L425 117H569" fill="none" />
              <circle cx="377" cy="147" r="4" fill={ink} stroke={enamel} />
              <text x="567" y="107" textAnchor="end" stroke="none">LiDAR</text>
            </g>
            <g className="rover-base">
              <path d="M408 415L478 442H660" fill="none" />
              <circle cx="408" cy="415" r="4" />
              <text x="658" y="432" textAnchor="end" stroke="none">Drive wheel</text>
            </g>
          </g>
        </g>
      </svg>
      <figcaption>
        <Link href="/work/autonomous-navigation-rover/" prefetch={false}>Rover concept <ArrowUpRight /></Link>
        <label>
          <input type="checkbox" aria-label="Exploded view" />
          <svg width="19" height="19" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.5" fill="none" aria-hidden="true">
            <path d="M1 6L10 2L19 6L10 10ZM1 10L10 14L19 10M1 14L10 18L19 14" />
          </svg>
          Exploded view
        </label>
      </figcaption>
    </figure>
  )
}
