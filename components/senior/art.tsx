import { cn } from '@/lib/utils'

/*
 * 화면에 쓰는 그림. 규칙은 docs/senior-booking-design.md 9장에 있다.
 * 색은 app/globals.css의 이름만 쓴다. 주황은 봉다리와 부리에만, 초록은 잔디와 잎에만 칠한다.
 */
const NAVY = 'var(--primary)'
const WHITE = 'var(--card)'
const RED = 'var(--cta)'
const ORANGE = 'var(--help)'
const SKY = 'var(--meme)'
const GRASS = 'var(--art-grass)'
const STAND = 'var(--art-stand)'
const LEAF = 'var(--success)'
const SAND = 'var(--notice)'
const GRAY = 'var(--line)'
const BLUSH = 'var(--error)'

const ROUND = { strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const LINE = { stroke: NAVY, strokeWidth: 4, ...ROUND } as const
const THIN = { stroke: NAVY, strokeWidth: 3, ...ROUND } as const

type ArtProps = {
  className?: string
  /** 그림 설명. 옆의 글이 같은 뜻을 전하면 비워서 낭독기가 지나가게 한다. */
  label?: string
}

function Svg({
  w,
  h,
  label,
  className,
  children,
  ...props
}: ArtProps & { w: number; h: number } & Omit<React.ComponentProps<'svg'>, 'className'>) {
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={cn('block', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...props}
    >
      {children}
    </svg>
  )
}

/** 짤 카드 안의 넓은 그림. 다음 버튼을 밀어내지 않게 높이를 막는다. */
const WIDE = 'h-auto max-h-[156px] w-full'

function At({ x, y, s = 1, children }: { x: number; y: number; s?: number; children: React.ReactNode }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>
}

/* ---------- 매기 (160 x 172) ---------- */

export type MaegiMood = 'default' | 'happy' | 'cheer' | 'sad' | 'serious'
export type MaegiItem = 'ticket' | 'letter' | 'headset'

function Bag() {
  return (
    <>
      <path
        d="M80 26C70 6 54 4 50 12c-3 8 12 16 30 14ZM80 26c10-20 26-22 30-14 3 8-12 16-30 14Z"
        fill={ORANGE}
        {...LINE}
      />
      <path d="M36 70C24 40 52 24 80 24s56 16 44 46c-10 7-78 7-88 0Z" fill={ORANGE} {...LINE} />
      <path d="M58 42c-7 6-9 12-8 18M80 36v10M102 42c7 6 9 12 8 18" fill="none" {...LINE} />
    </>
  )
}

function Eyes({ mood }: { mood: MaegiMood }) {
  const dots = (
    <>
      <circle cx="62" cy="90" r="5" fill={NAVY} />
      <circle cx="98" cy="90" r="5" fill={NAVY} />
    </>
  )
  switch (mood) {
    case 'happy':
      return <path d="M54 92q8-10 16 0M90 92q8-10 16 0" fill="none" {...LINE} />
    case 'cheer':
      return <path d="M55 84l12 7-12 7M105 84l-12 7 12 7" fill="none" {...LINE} />
    case 'sad':
      return (
        <>
          <path d="M54 88q8 8 16 0M90 88q8 8 16 0" fill="none" {...LINE} />
          <path
            d="M60 100c-5 8-5 12 0 12s5-4 0-12ZM102 100c-5 8-5 12 0 12s5-4 0-12Z"
            fill={SKY}
            stroke={NAVY}
            strokeWidth={3}
          />
        </>
      )
    case 'serious':
      return (
        <>
          {dots}
          <path d="M52 78l18 5M108 78l-18 5" fill="none" {...LINE} />
        </>
      )
    default:
      return dots
  }
}

function Item({ item }: { item: MaegiItem }) {
  switch (item) {
    case 'ticket':
      return <PaperTicket x={80} y={140} rotate={-6} s={0.8} />
    case 'letter':
      return (
        <g transform="translate(80 142) rotate(-8)">
          <rect x="-26" y="-16" width="52" height="32" rx="4" fill={WHITE} {...LINE} />
          <path d="M-26-14L0 5l26-19" fill="none" {...LINE} />
        </g>
      )
    case 'headset':
      return (
        <>
          <path d="M34 88C30 50 130 50 126 88" fill="none" {...LINE} />
          <rect x="26" y="80" width="16" height="26" rx="7" fill={NAVY} />
          <rect x="118" y="80" width="16" height="26" rx="7" fill={NAVY} />
          <path d="M34 106q4 20 26 18" fill="none" {...LINE} />
          <circle cx="62" cy="124" r="5" fill={RED} />
        </>
      )
  }
}

/** 봉다리를 쓴 갈매기. 구단 마스코트처럼 보이지 않게 모자, 유니폼, 글자를 넣지 않는다. */
function Bird({ mood, item }: { mood: MaegiMood; item?: MaegiItem }) {
  const open = mood === 'happy' || mood === 'cheer'
  const wing = (
    <path
      d={
        open
          ? 'M36 124C14 118 1 98 5 78c18 2 32 14 38 30Z'
          : 'M34 108C14 116 8 136 14 152c14-1 24-10 28-24Z'
      }
      fill={NAVY}
      {...LINE}
    />
  )
  return (
    <>
      <path d="M66 158v10h-8M94 158v10h8" fill="none" {...LINE} />
      <path
        d="M38 66C36 92 28 108 28 128c0 24 24 32 52 32s52-8 52-32c0-20-8-36-10-62Z"
        fill={WHITE}
        {...LINE}
      />
      {wing}
      <g transform="translate(160 0) scale(-1 1)">{wing}</g>
      <Bag />
      <Eyes mood={mood} />
      {mood !== 'sad' && mood !== 'serious' && (
        <>
          <circle cx="48" cy="104" r="6" fill={BLUSH} />
          <circle cx="112" cy="104" r="6" fill={BLUSH} />
        </>
      )}
      <path
        d={open ? 'M68 101q12-6 24 0-3 18-12 18t-12-18Z' : 'M69 103q11-8 22 0-5 11-11 11t-11-11Z'}
        fill={ORANGE}
        {...LINE}
      />
      {item && <Item item={item} />}
    </>
  )
}

export function MaegiArt({
  mood = 'default',
  item,
  className,
  label,
}: ArtProps & { mood?: MaegiMood; item?: MaegiItem }) {
  return (
    <Svg w={160} h={172} label={label} className={className}>
      <Bird mood={mood} item={item} />
    </Svg>
  )
}

/* ---------- 함께 쓰는 모양 ---------- */

function Ball({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r})`}>
      <circle r="1" fill={WHITE} {...LINE} strokeWidth={4 / r} />
      <path
        d="M-.55-.7q.6.7 0 1.4M.55-.7q-.6.7 0 1.4"
        fill="none"
        stroke={RED}
        strokeWidth={3 / r}
        strokeLinecap="round"
      />
    </g>
  )
}

function PaperTicket({ x, y, rotate = 0, s = 1 }: { x: number; y: number; rotate?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path d="M-36-20h72v12a8 8 0 0 0 0 16v12h-72V8a8 8 0 0 0 0-16Z" fill={WHITE} {...LINE} />
      <path d="M16-18v36" stroke={NAVY} strokeWidth={3} strokeDasharray="4 6" />
      <path d="M-24-6h28M-24 6h18" {...LINE} />
    </g>
  )
}

function Limb({ d, color }: { d: string; color: string }) {
  return (
    <>
      <path d={d} fill="none" stroke={NAVY} strokeWidth={17} {...ROUND} />
      <path d={d} fill="none" stroke={color} strokeWidth={9} {...ROUND} />
    </>
  )
}

const ARM = {
  leftDown: 'M-20 58L-32 84',
  rightDown: 'M20 58L32 84',
  leftUp: 'M-20 62L-38 40L-34 14',
  rightUp: 'M20 62L38 40L34 14',
  leftWave: 'M-20 62L-36 42L-30 16',
  rightWave: 'M20 62L36 42L30 16',
  leftHold: 'M-20 58L-36 78',
  rightHold: 'M20 58L36 78',
  leftCall: 'M-20 60L-38 50L-27 30',
  rightCall: 'M20 60L38 50L27 30',
}

/** 사람. 가운데가 x=0, 머리 위가 y=0이다. 시니어는 흰 곱슬머리와 흰 옷, 가족은 남색이다. */
function Fan({ senior = false, arms = [], legs = true }: { senior?: boolean; arms?: string[]; legs?: boolean }) {
  const shirt = senior ? WHITE : NAVY
  return (
    <>
      {legs && (
        <>
          <Limb d="M-9 98V118" color={GRAY} />
          <Limb d="M9 98V118" color={GRAY} />
        </>
      )}
      {senior && (
        <g fill={WHITE} {...LINE}>
          <circle cx="-17" cy="16" r="9" />
          <circle cx="17" cy="16" r="9" />
          <circle cx="-10" cy="5" r="10" />
          <circle cx="10" cy="5" r="10" />
          <circle cx="0" cy="1" r="10" />
        </g>
      )}
      <path d="M-24 104V64c0-14 10-20 24-20s24 6 24 20v40Z" fill={shirt} {...LINE} />
      {arms.map((d) => (
        <Limb key={d} d={d} color={shirt} />
      ))}
      <circle cx="0" cy="24" r="20" fill={WHITE} {...LINE} />
      {senior ? (
        <path d="M-17 15q17-12 34 0" fill="none" {...LINE} />
      ) : (
        <path d="M-20 24C-22-2 22-2 20 24q-8-10-18-10t-22 10Z" fill={NAVY} {...LINE} />
      )}
      <path d="M-11 25q4-6 8 0M3 25q4-6 8 0M-6 33q6 6 12 0" fill="none" {...THIN} />
    </>
  )
}

/* ---------- 화면 그림 ---------- */

const CROWD_COLORS = [WHITE, SKY, RED, SKY, WHITE, GRAY, SKY]
const CROWD = Array.from({ length: 4 * 30 }, (_, n) => {
  const row = Math.floor(n / 30)
  const i = n % 30
  const x = 6 + i * 12.4 + (row % 2) * 6
  const y = 196 + row * 11 - ((x - 180) / 180) ** 2 * 16
  return { x: x.toFixed(1), y: y.toFixed(1), color: CROWD_COLORS[(i * 5 + row * 3) % 7] }
})

function LightTower({ x }: { x: number }) {
  return (
    <>
      <path d={`M${x} 250V96`} stroke={SKY} strokeWidth={6} />
      <path d={`M${x - 22} 62h44v32h-44Z`} fill={SKY} />
      {[-14, 0, 14].map((dx) =>
        [71, 85].map((y) => <circle key={`${dx}-${y}`} cx={x + dx} cy={y} r="5" fill={WHITE} />),
      )}
    </>
  )
}

/** 화면 1의 야간 구장. 아래쪽 잔디가 짤 문구의 바탕으로 이어진다. */
export function StadiumArt({ className, label }: ArtProps) {
  return (
    <Svg w={360} h={262} label={label} className={className} preserveAspectRatio="xMidYMax slice">
      <path d="M-10 172Q180 206 370 172V262H-10Z" fill={STAND} />
      <LightTower x={34} />
      <LightTower x={326} />
      {CROWD.map((c) => (
        <circle key={`${c.x}-${c.y}`} cx={c.x} cy={c.y} r="4.4" fill={c.color} />
      ))}
      <path d="M-10 236Q180 262 370 236V264H-10Z" fill={GRASS} />
    </Svg>
  )
}

export function PressArt({ className = WIDE, label }: ArtProps) {
  return (
    <Svg w={320} h={160} label={label} className={className}>
      <path d="M88 132h144v16H88Z" fill={NAVY} {...LINE} />
      <path d="M104 132v-12c0-16 24-26 56-26s56 10 56 26v12Z" fill={WHITE} {...LINE} />
      <path
        d="M146 100V28c0-15 24-15 24 0v36l30 7c12 3 16 10 14 20l-6 24h-44Z"
        fill={SKY}
        {...LINE}
      />
      <path d="M146 100c-12-14-22-12-22-4 0 6 12 18 22 24M184 68v14M198 72v14" fill={SKY} {...LINE} />
      <path
        d="M84 96L66 84M78 116H56M236 96l18-12M242 116h22"
        stroke={RED}
        strokeWidth={5}
        strokeLinecap="round"
      />
    </Svg>
  )
}

function Phone({ x }: { x: number }) {
  return <rect x={x - 6} y="11" width="12" height="26" rx="4" fill={NAVY} {...LINE} />
}

export function CallArt({ className = WIDE, label }: ArtProps) {
  return (
    <Svg w={320} h={140} label={label} className={className}>
      <At x={74} y={14}>
        <Fan arms={[ARM.leftDown, ARM.rightCall]} />
        <Phone x={26} />
      </At>
      <At x={246} y={14}>
        <Fan senior arms={[ARM.leftCall, ARM.rightDown]} />
        <Phone x={-26} />
      </At>
      <path
        d="M132 50q8 12 0 24M146 42q14 20 0 40M188 50q-8 12 0 24M174 42q-14 20 0 40"
        fill="none"
        stroke={RED}
        strokeWidth={5}
        strokeLinecap="round"
      />
    </Svg>
  )
}

export function GiveArt({ item, className, label }: ArtProps & { item: 'ball' | 'ticket' }) {
  return (
    <Svg w={160} h={108} label={label} className={className}>
      <At x={36} y={8} s={0.8}>
        <Fan senior arms={['M-20 58L-30 82', 'M20 60L46 60']} />
      </At>
      <At x={124} y={8} s={0.8}>
        <Fan arms={['M-20 60L-46 60', 'M20 58L30 82']} />
      </At>
      {item === 'ball' ? <Ball x={80} y={54} r={13} /> : <PaperTicket x={80} y={54} rotate={-8} s={0.55} />}
    </Svg>
  )
}

export type Season = 'spring' | 'summer' | 'autumn' | 'winter'

const SEASON_MOOD: Record<Season, MaegiMood> = {
  spring: 'happy',
  summer: 'serious',
  autumn: 'sad',
  winter: 'default',
}

function SeasonMark({ season }: { season: Season }) {
  switch (season) {
    case 'spring':
      return (
        <g transform="translate(122 34)" fill={BLUSH} stroke={NAVY} strokeWidth={3}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-12" rx="7" ry="10" transform={`rotate(${a})`} />
          ))}
          <circle r="5" fill={SAND} />
        </g>
      )
    case 'summer':
      return (
        <g transform="translate(122 34)">
          <circle r="12" fill={SAND} {...LINE} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <path key={a} d="M0-19v-6" transform={`rotate(${a})`} {...LINE} />
          ))}
        </g>
      )
    case 'autumn':
      return (
        <g transform="translate(122 38) rotate(25)">
          <path d="M0-24C18-10 16 10 0 18-16 10-18-10 0-24Z" fill={SAND} {...LINE} />
          <path d="M0-10v38" {...LINE} />
        </g>
      )
    case 'winter':
      return (
        <g transform="translate(122 36)" fill="none" {...LINE}>
          {[0, 60, 120].map((a) => (
            <path key={a} d="M0-22v44M-6-17l6 6 6-6M-6 17l6-6 6 6" transform={`rotate(${a})`} />
          ))}
        </g>
      )
  }
}

export function SeasonArt({ season, className, label }: ArtProps & { season: Season }) {
  return (
    <Svg w={150} h={96} label={label} className={className}>
      <At x={4} y={0} s={0.55}>
        <Bird mood={SEASON_MOOD[season]} />
      </At>
      <SeasonMark season={season} />
    </Svg>
  )
}

export function OneFanArt({ className, label }: ArtProps) {
  return (
    <Svg w={130} h={132} label={label} className={className}>
      <At x={65} y={8}>
        <Fan senior arms={[ARM.leftDown, ARM.rightUp]} />
      </At>
      <Ball x={103} y={14} r={11} />
    </Svg>
  )
}

function Pair({ gap }: { gap: number }) {
  return (
    <>
      <Fan senior arms={[ARM.leftWave, ARM.rightHold]} />
      <At x={gap} y={0}>
        <Fan arms={[ARM.leftHold, ARM.rightWave]} />
      </At>
    </>
  )
}

export function TwoFansArt({ className, label }: ArtProps) {
  return (
    <Svg w={170} h={132} label={label} className={className}>
      <At x={48} y={8}>
        <Pair gap={72} />
      </At>
    </Svg>
  )
}

/** 화면 6-2의 구역 위치. 3루 쪽(왼쪽) 관중석에 구역 이름을 적는다. 글자는 너비 320px에서도 20px을 넘는다. */
export function FieldArt({ zones, className, label }: ArtProps & { zones: string[] }) {
  return (
    <Svg w={320} h={190} label={label} className={className}>
      <path d="M160 178L70 88C96 40 224 40 250 88Z" fill={GRASS} {...LINE} />
      <path d="M160 168l-44-44 44-44 44 44Z" fill={SAND} {...LINE} />
      <path d="M160 146l-22-22 22-22 22 22Z" fill={LEAF} stroke={NAVY} strokeWidth={3} />
      {[
        [160, 80],
        [116, 124],
        [204, 124],
        [160, 168],
      ].map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={x - 6}
          y={y - 6}
          width="12"
          height="12"
          fill={WHITE}
          stroke={NAVY}
          strokeWidth={3}
          transform={`rotate(45 ${x} ${y})`}
        />
      ))}
      <circle cx="160" cy="124" r="5" fill={WHITE} stroke={NAVY} strokeWidth={3} />
      <path
        d="M272 82l-92 96M266 70C230 14 90 14 54 70"
        fill="none"
        stroke={GRAY}
        strokeWidth={14}
        strokeLinecap="round"
      />
      {zones.map((zone, i) => {
        const x = 39 + i * 27
        const y = 83 + i * 27
        return (
          <g key={zone}>
            <rect
              x={x - 18}
              y={y - 17}
              width="36"
              height="34"
              rx="6"
              fill={NAVY}
              transform={`rotate(45 ${x} ${y})`}
            />
            <text x={x} y={y + 9} textAnchor="middle" fontSize="26" fontWeight="900" fill={WHITE}>
              {zone}
            </text>
          </g>
        )
      })}
    </Svg>
  )
}

export function PraiseArt({ className = WIDE, label }: ArtProps) {
  return (
    <Svg w={320} h={164} label={label} className={className}>
      <At x={56} y={0} s={0.95}>
        <Bird mood="happy" />
      </At>
      <g transform="translate(246 74) rotate(-10)" stroke={RED} strokeWidth={4} fill={WHITE}>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <circle key={a} cx="0" cy="-32" r="14" transform={`rotate(${a})`} />
        ))}
        <circle r="33" />
        <path d="M-16 0l11 12 21-24" fill="none" {...ROUND} strokeWidth={7} />
      </g>
    </Svg>
  )
}

const CONFETTI: [number, number, string][] = [
  [20, 20, RED],
  [52, 8, WHITE],
  [108, 14, NAVY],
  [150, 6, RED],
  [208, 12, WHITE],
  [262, 8, NAVY],
  [300, 22, RED],
  [286, 60, WHITE],
  [34, 66, NAVY],
]

export function CheerArt({ className = WIDE, label }: ArtProps) {
  return (
    <Svg w={320} h={150} label={label} className={className}>
      {CONFETTI.map(([x, y, color], i) => (
        <rect
          key={x}
          x={x - 4}
          y={y - 6}
          width="8"
          height="13"
          rx="2"
          fill={color}
          transform={`rotate(${i * 37} ${x} ${y})`}
        />
      ))}
      <At x={72} y={26}>
        <Fan senior arms={[ARM.leftUp, ARM.rightUp]} />
      </At>
      <At x={248} y={26}>
        <Fan arms={[ARM.leftUp, ARM.rightUp]} />
      </At>
      <At x={106} y={12} s={0.68}>
        <Bird mood="cheer" />
      </At>
    </Svg>
  )
}

export function IdCardArt({ className = WIDE, label }: ArtProps) {
  return (
    <Svg w={320} h={150} label={label} className={className}>
      <rect x="62" y="12" width="196" height="126" rx="14" fill={WHITE} {...LINE} />
      <path d="M62 26a14 14 0 0 1 14-14h168a14 14 0 0 1 14 14v12H62Z" fill={NAVY} {...LINE} />
      <rect x="78" y="52" width="70" height="72" rx="8" fill={SKY} {...LINE} />
      <svg x="80" y="54" width="66" height="68" viewBox="-34 -14 68 70">
        <Fan senior legs={false} />
      </svg>
      <path d="M166 62h72M166 82h50M166 102h62" stroke={GRAY} strokeWidth={8} strokeLinecap="round" />
      <circle cx="248" cy="124" r="19" fill={LEAF} {...LINE} />
      <path d="M239 124l7 7 12-14" fill="none" {...LINE} />
    </Svg>
  )
}

export function NoTicketArt({ className, label }: ArtProps) {
  return (
    <Svg w={320} h={150} label={label} className={className}>
      <At x={60} y={0} s={0.86}>
        <Bird mood="sad" />
      </At>
      <g transform="translate(238 84) rotate(8)">
        <path
          d="M-44-25h88v15a10 10 0 0 0 0 20v15h-88V10a10 10 0 0 0 0-20Z"
          fill="none"
          stroke={NAVY}
          strokeWidth={4}
          strokeDasharray="8 8"
        />
        <text y="9" textAnchor="middle" fontSize="26" fontWeight="900" fill={NAVY}>
          ?
        </text>
      </g>
    </Svg>
  )
}

/* ---------- 알림창 그림 ---------- */

/** 봉다리가 세 단계로 부푼다. 움직임은 app/globals.css의 bag-stage에 있다. */
export function BagArt({ className, label }: ArtProps) {
  return (
    <Svg w={320} h={150} label={label} className={className}>
      <g className="bag-stage-1">
        <g transform="translate(160 118) scale(.55 .5) translate(-80 -70)">
          <Bag />
        </g>
      </g>
      <g className="bag-stage-2">
        <g transform="translate(160 122) scale(1.05) translate(-80 -70)">
          <Bag />
        </g>
      </g>
      <g className="bag-stage-3">
        <g transform="translate(160 136) scale(1.75 1.72) translate(-80 -72)">
          <Bag />
        </g>
      </g>
    </Svg>
  )
}

export function FamilyAddedArt({ className, label }: ArtProps) {
  return (
    <Svg w={320} h={140} label={label} className={className}>
      <At x={112} y={10}>
        <Pair gap={80} />
      </At>
    </Svg>
  )
}

export function SoldOutArt({ className, label }: ArtProps) {
  return (
    <Svg w={320} h={130} label={label} className={className}>
      <path d="M160 24c0-10 6-16 14-18" fill="none" {...LINE} />
      <path d="M160 22c-20-18-44-12-50 2 18 12 38 10 50-2Z" fill={LEAF} {...LINE} />
      {[4, 3, 2, 1].map((n, row) =>
        Array.from({ length: n }, (_, i) => (
          <circle
            key={`${row}-${i}`}
            cx={160 + (i - (n - 1) / 2) * 28}
            cy={34 + row * 24}
            r="12"
            fill="none"
            stroke={NAVY}
            strokeWidth={3.5}
            strokeDasharray="6 6"
          />
        )),
      )}
      <path d="M88 122h144" {...LINE} />
    </Svg>
  )
}

export function SeatTakenArt({ className, label }: ArtProps) {
  return (
    <Svg w={320} h={150} label={label} className={className}>
      <At x={40} y={0} s={0.86}>
        <Bird mood="serious" />
      </At>
      <g transform="translate(232 78)">
        <circle r="40" fill={NAVY} {...LINE} />
        <path d="M0-40c0-14 6-22 16-24" fill="none" {...LINE} />
        <path d="M0-42c-18-16-38-10-42 2 16 10 32 8 42-2Z" fill={LEAF} {...LINE} />
        <path d="M-13-13l26 26M13-13l-26 26" stroke={WHITE} strokeWidth={8} strokeLinecap="round" />
      </g>
    </Svg>
  )
}

export function SeatFullArt({ className, label }: ArtProps) {
  return (
    <Svg w={320} h={150} label={label} className={className}>
      <At x={40} y={0} s={0.86}>
        <Bird mood="default" />
      </At>
      <g transform="translate(232 84)">
        <path d="M0-48c0-12 6-18 14-20" fill="none" {...LINE} />
        <circle cx="-26" cy="-22" r="24" fill={NAVY} {...LINE} />
        <circle cx="26" cy="-22" r="24" fill={NAVY} {...LINE} />
        <circle cy="20" r="24" fill={NAVY} {...LINE} />
        <path
          d="M-62-36l-12-6M62-36l12-6M-40 22l-12 8M40 22l12 8"
          stroke={RED}
          strokeWidth={5}
          strokeLinecap="round"
        />
      </g>
    </Svg>
  )
}

export function GoodbyeTicketArt({ className, label }: ArtProps) {
  return (
    <Svg w={320} h={140} label={label} className={className}>
      <At x={60} y={0} s={0.8}>
        <Bird mood="sad" />
      </At>
      <PaperTicket x={238} y={50} rotate={-18} />
      <path d="M180 84q14 10 28 0M196 104q14 10 28 0" fill="none" {...LINE} />
    </Svg>
  )
}

export function FoundTicketArt({ className, label }: ArtProps) {
  return (
    <Svg w={320} h={150} label={label} className={className}>
      <At x={40} y={0} s={0.86}>
        <Bird mood="happy" />
      </At>
      <PaperTicket x={238} y={74} rotate={-10} s={1.3} />
    </Svg>
  )
}
