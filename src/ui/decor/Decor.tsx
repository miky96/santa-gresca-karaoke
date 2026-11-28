// Decoració SVG de la ressaca: garlanda trencada, arbre mig cremat i deixalles a terra.
// Tot és decoratiu (aria-hidden) excepte l'arbre, que té una descripció.

type Flicker = 1 | 2 | 3;
interface Bulb {
  x: number;
  y: number;
  rot: number;
  /** Sense color = bombeta rebentada. */
  color?: string;
  flicker?: Flicker;
}

const RED = '#e8281e';
const YELLOW = '#f5c542';
const GREEN = '#3fae5a';
const BLUE = '#4aa3ff';

const GARLAND_BULBS: Bulb[] = [
  { x: 60, y: 64, rot: 10, color: YELLOW, flicker: 3 },
  { x: 140, y: 84, rot: -6 },
  { x: 330, y: 92, rot: 12, color: GREEN },
  { x: 420, y: 104, rot: -8, color: RED, flicker: 1 },
  { x: 500, y: 96, rot: 20 },
  { x: 90, y: 41, rot: 8, color: RED },
  { x: 180, y: 52, rot: -4 },
  { x: 270, y: 46, rot: -10, color: YELLOW, flicker: 1 },
  { x: 450, y: 41, rot: 6, color: GREEN },
  { x: 540, y: 52, rot: -3, color: RED, flicker: 2 },
  { x: 630, y: 46, rot: 14 },
  { x: 720, y: 26, rot: -2, color: BLUE },
  { x: 810, y: 41, rot: 4, color: YELLOW },
  { x: 900, y: 52, rot: -22 },
  { x: 990, y: 46, rot: -6, color: RED },
  { x: 1060, y: 30, rot: 8, color: GREEN, flicker: 3 },
  { x: 1172, y: 124, rot: -70 },
  { x: 1296, y: 130, rot: 58, color: GREEN, flicker: 1 },
  { x: 1390, y: 34, rot: -14, color: YELLOW },
];

function GarlandBulb({ x, y, rot, color, flicker }: Bulb) {
  return (
    <g
      transform={`translate(${x},${y}) rotate(${rot})`}
      className={flicker ? `sg-flick${flicker}` : undefined}
      fill={color}
      filter={color ? 'url(#sg-glow)' : undefined}
    >
      <use href={color ? '#sg-bulb-lit' : '#sg-bulb-broken'} />
    </g>
  );
}

export function Garland() {
  return (
    <svg className="sg-garland" aria-hidden="true" viewBox="0 0 1440 180" preserveAspectRatio="xMidYMin slice">
      <defs>
        <filter id="sg-glow" x="-200%" y="-200%" width="500%" height="500%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <g id="sg-bulb-lit">
          <rect x="-4" y="0" width="8" height="9" rx="1" fill="#4a4244" />
          <path d="M0,8 C-10,12 -10,29 0,35 C10,29 10,12 0,8Z" />
        </g>
        <g id="sg-bulb-broken">
          <rect x="-4" y="0" width="8" height="9" rx="1" fill="#4a4244" />
          <path
            d="M0,8 C-10,12 -10,22 -7,25 L-3,21 L-1,27 L2,21 L6,25 C10,20 9,12 0,8Z"
            fill="#2b2628"
            stroke="#6b6265"
            strokeWidth="1.2"
          />
          <path d="M-3,13 L1,17 L-2,20" stroke="#9a9093" strokeWidth="1" fill="none" />
        </g>
      </defs>
      <path
        d="M0,14 Q180,84 360,24 Q540,84 720,24 Q900,84 1080,24 Q1130,40 1160,50 C1172,92 1148,108 1172,126"
        fill="none"
        stroke="#3a3335"
        strokeWidth="2.5"
      />
      <path d="M1440,14 Q1360,60 1300,70 C1288,100 1312,114 1296,132" fill="none" stroke="#3a3335" strokeWidth="2.5" />
      <path d="M0,40 Q120,120 260,70 Q420,128 560,76" fill="none" stroke="#3a3335" strokeWidth="2" />
      {GARLAND_BULBS.map((b, i) => (
        <GarlandBulb key={i} {...b} />
      ))}
      {/* Espurnes que surten de la punta trencada de la bombeta penjant (≈ 1197,133). */}
      <g stroke={YELLOW} strokeWidth="2" strokeLinecap="round" className="sg-flick2">
        <path d="M1202.6,135 L1212,138.4" />
        <path d="M1201.9,129.6 L1210.1,123.8" />
        <path d="M1198.6,138.8 L1201.1,148.5" />
      </g>
    </svg>
  );
}

const EMBERS: Array<[number, number, number]> = [
  [196, 272, 3],
  [206, 318, 3.5],
  [214, 362, 3],
  [200, 228, 3],
  [206, 272, 2.5],
  [186, 118, 3],
  [184, 166, 2.5],
  [284, 346, 2.5],
  [244, 226, 2],
];

export function BurntTree() {
  return (
    <svg className="sg-tree" role="img" aria-label="Arbre de Nadal mig cremat i tort, amb fum i llums fosses" viewBox="0 -60 360 520">
      <defs>
        <filter id="sg-tglow" x="-300%" y="-300%" width="700%" height="700%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g fill="none" stroke="#8f8689" strokeLinecap="round">
        <path className="sg-smoke1" d="M226,110 C206,80 246,60 226,30 C212,10 236,-10 230,-30" strokeWidth="12" />
        <path className="sg-smoke2" d="M262,200 C246,170 282,150 266,118 C254,96 276,76 270,56" strokeWidth="9" />
        <path className="sg-smoke1" d="M286,300 C272,276 300,260 288,236" strokeWidth="7" />
      </g>
      <rect x="168" y="386" width="24" height="22" fill="#4a2e1c" />
      <path d="M128,404 L232,404 L220,452 L140,452 Z" fill="#7a1712" />
      <path d="M131,416 L229,416" stroke="#c9b37a" strokeWidth="4" />
      <path d="M180,250 L40,390 L202,390 L214,362 L196,340 L206,318 L188,292 L196,272 Z" fill="#2c7a45" />
      <path
        d="M180,250 L196,272 L188,292 L206,318 L196,340 L214,362 L202,390 L320,390 L300,372 L306,358 L284,346 L290,330 L268,318 L262,300 L244,296 L236,280 L214,272 L200,256 Z"
        fill="#1c1617"
      />
      <path d="M180,160 L70,290 L196,290 L206,272 L190,252 L200,228 L184,204 L192,182 Z" fill="#33874f" />
      <path
        d="M180,160 L192,182 L184,204 L200,228 L190,252 L206,272 L196,290 L290,290 L272,276 L278,262 L258,252 L262,236 L244,226 L240,210 L224,204 L220,188 L204,182 L196,170 Z"
        fill="#1c1617"
      />
      <path d="M180,70 L105,195 L170,195 L184,166 L172,140 L186,118 L176,96 Z" fill="#3a9558" />
      <path
        d="M180,70 L176,96 L186,118 L172,140 L184,166 L170,195 L255,195 L238,182 L242,168 L224,158 L228,142 L212,132 L210,114 L196,106 L194,88 Z"
        fill="#1c1617"
      />
      <g fill="#ff7a1a" filter="url(#sg-tglow)">
        {EMBERS.map(([cx, cy, r], i) => (
          <circle key={i} className={i % 2 ? 'sg-ember2' : 'sg-ember1'} cx={cx} cy={cy} r={r} />
        ))}
      </g>
      <path
        d="M66,370 Q130,346 196,352 M92,272 Q140,256 192,258 M120,180 Q150,168 178,172"
        fill="none"
        stroke="#3a3335"
        strokeWidth="1.6"
      />
      <g filter="url(#sg-tglow)">
        <circle cx="80" cy="364" r="5" fill={YELLOW} className="sg-flick1" />
        <circle cx="124" cy="352" r="5" fill={RED} />
        <circle cx="168" cy="350" r="5" fill={BLUE} className="sg-flick2" />
        <circle cx="108" cy="266" r="5" fill={RED} className="sg-flick3" />
        <circle cx="150" cy="258" r="5" fill={YELLOW} />
        <circle cx="136" cy="174" r="4.5" fill={GREEN} className="sg-flick1" />
      </g>
      <circle cx="190" cy="352" r="5" fill="#2b2628" stroke="#6b6265" />
      <circle cx="180" cy="258" r="5" fill="#2b2628" stroke="#6b6265" />
      <circle cx="100" cy="384" r="10" fill={RED} />
      <circle cx="140" cy="300" r="9" fill={YELLOW} />
      <circle cx="158" cy="210" r="8" fill={RED} />
      <g transform="translate(184,62) rotate(38)">
        <path
          d="M0,-26 L7,-8 L26,-8 L11,3 L16,22 L0,11 L-16,22 L-11,3 L-26,-8 L-7,-8 Z"
          fill="#c9b37a"
          stroke="#8a7a4e"
          strokeWidth="2"
        />
        <path d="M7,-8 L26,-8 L11,3 Z" fill="#0f0d0e" />
      </g>
      <path d="M262,446 L284,440 L272,456 Z" fill="#c9b37a" />
      <path d="M60,452 A14,14 0 0 1 70,428 L76,436 L72,444 L80,448 L78,454 Z" fill={RED} />
      <path d="M86,454 L84,444 L92,438 A14,14 0 0 1 98,454 Z" fill="#b81e15" />
      <g fill="#3a3335">
        <ellipse cx="290" cy="452" rx="40" ry="5" />
        <circle cx="250" cy="444" r="3" />
        <circle cx="316" cy="440" r="2.5" />
        <circle cx="302" cy="432" r="2" />
      </g>
    </svg>
  );
}

const FLOOR_BULBS: Array<{ cx: number; cy: number; rot: number; color?: string; flicker?: Flicker }> = [
  { cx: 200, cy: 104, rot: 60, color: RED },
  { cx: 300, cy: 118, rot: -30, color: YELLOW, flicker: 1 },
  { cx: 408, cy: 112, rot: 80, color: GREEN },
  { cx: 480, cy: 114, rot: 20 },
  { cx: 560, cy: 124, rot: -70, color: BLUE, flicker: 3 },
  { cx: 650, cy: 116, rot: -50 },
  { cx: 730, cy: 118, rot: 40, color: RED, flicker: 2 },
];

interface Bauble {
  x: number;
  rot: number;
  color: string;
  shade: string;
}

const FLOOR_BAUBLES: Bauble[] = [
  { x: 70, rot: -8, color: GREEN, shade: '#1f5a34' },
  { x: 870, rot: 6, color: '#c9a43a', shade: '#8a6d1f' },
  { x: 1200, rot: -4, color: RED, shade: '#b81e15' },
];

/** Bola de Nadal rebentada a terra: dues meitats, el capuchó i uns quants vidres. */
function BrokenBauble({ x, rot, color, shade }: Bauble) {
  return (
    <g transform={`translate(${x},114) rotate(${rot})`}>
      <path d="M-15,12 A14,14 0 0 1 -5,-12 L1,-4 L-3,4 L5,8 L3,14 Z" fill={color} />
      <path d="M-10,2 A9,9 0 0 1 -7,-6" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M11,14 L9,4 L17,-2 A14,14 0 0 1 23,14 Z" fill={shade} />
      <rect x="28" y="6" width="10" height="7" rx="1" fill="#c9b37a" transform="rotate(-25 33 9)" />
      <path d="M-28,14 l5,-6 l4,6 Z M42,14 l4,-5 l5,5 Z M-36,14 l2,-3 l3,3 Z" fill={color} />
    </g>
  );
}

export function FloorJunk() {
  return (
    <svg className="sg-floor" aria-hidden="true" viewBox="0 0 1440 140" preserveAspectRatio="xMidYMax slice">
      <defs>
        <filter id="sg-fglow" x="-300%" y="-300%" width="700%" height="700%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path d="M0,128 L1440,128" stroke="#2b2628" strokeWidth="2" />
      <path
        d="M120,124 C200,90 260,140 330,110 C380,88 420,130 360,126 C300,122 340,96 420,104 C520,114 560,128 640,118 C700,110 760,128 820,122"
        fill="none"
        stroke="#3a3335"
        strokeWidth="2.2"
      />
      {FLOOR_BULBS.map((b, i) => (
        <ellipse
          key={i}
          cx={b.cx}
          cy={b.cy}
          rx="5"
          ry="9"
          transform={`rotate(${b.rot} ${b.cx} ${b.cy})`}
          fill={b.color ?? '#2b2628'}
          stroke={b.color ? undefined : '#6b6265'}
          filter={b.color ? 'url(#sg-fglow)' : undefined}
          className={b.flicker ? `sg-flick${b.flicker}` : undefined}
        />
      ))}
      <g transform="translate(960,96) rotate(-18)">
        <path d="M0,24 L70,24 L50,-26 C44,-40 30,-44 20,-34 Z" fill={RED} />
        <rect x="-4" y="20" width="78" height="12" rx="6" fill="#f4efe9" />
        <circle cx="16" cy="-36" r="9" fill="#f4efe9" />
      </g>
      <g transform="translate(1120,104) rotate(-82)">
        <rect x="-14" y="-40" width="28" height="64" rx="8" fill="#2c5a3a" />
        <rect x="-6" y="-62" width="12" height="26" rx="3" fill="#2c5a3a" />
        <rect x="-14" y="-18" width="28" height="22" fill="#c9b37a" />
      </g>
      {FLOOR_BAUBLES.map((b, i) => (
        <BrokenBauble key={i} {...b} />
      ))}
    </svg>
  );
}
