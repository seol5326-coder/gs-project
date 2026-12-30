import { Button } from '@/components/ui/button'
import type { Game } from '@/lib/senior-data'
import { cn } from '@/lib/utils'
import { maegiArt, type MaegiMood } from './ascii'

type BigButtonProps = React.ComponentProps<typeof Button> & {
  tone?: 'primary' | 'cta' | 'outline' | 'danger' | 'help'
}

export function BigButton({ tone = 'primary', className, ...props }: BigButtonProps) {
  return (
    <Button
      className={cn(
        'h-auto min-h-14 w-full whitespace-normal rounded-lg px-5 py-3 text-xl font-bold leading-snug transition-colors duration-[120ms] ease-out focus-visible:ring-4 focus-visible:ring-ring focus-visible:ring-offset-2 [&_svg:not([class*=size-])]:size-6',
        tone === 'primary' && 'bg-primary text-primary-foreground hover:bg-primary/90',
        tone === 'cta' && 'min-h-16 bg-cta text-2xl font-black text-cta-foreground hover:bg-cta/90',
        tone === 'outline' &&
          'border-2 border-primary bg-card text-primary hover:bg-accent',
        tone === 'danger' &&
          'border-2 border-destructive bg-card text-destructive hover:bg-error',
        tone === 'help' && 'bg-help text-help-foreground hover:bg-help/90',
        'disabled:opacity-100 disabled:border-2 disabled:border-dashed disabled:border-edge disabled:bg-muted disabled:text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

export function Ascii({ art, className }: { art: string; className?: string }) {
  return (
    <pre
      aria-hidden="true"
      className={cn(
        'font-mono text-lg leading-[1.05] whitespace-pre text-meme-foreground',
        className,
      )}
    >
      {art}
    </pre>
  )
}

export function MemeCard({
  art,
  line,
  sub,
  children,
  className,
  artClassName,
  lineClassName,
}: {
  art?: string
  line?: React.ReactNode
  sub?: React.ReactNode
  children?: React.ReactNode
  className?: string
  artClassName?: string
  lineClassName?: string
}) {
  return (
    <figure
      data-meme
      className={cn(
        'relative flex flex-col items-center gap-3 overflow-hidden rounded-2xl bg-meme px-4 py-5 text-center text-meme-foreground',
        className,
      )}
    >
      {art && <Ascii art={art} className={artClassName} />}
      {children}
      {line && (
        <figcaption className={cn('text-pretty text-2xl font-black leading-snug', lineClassName)}>
          {line}
        </figcaption>
      )}
      {sub && <p className="text-pretty text-xl leading-relaxed">{sub}</p>}
    </figure>
  )
}

export function Maegi({
  mood = 'default',
  say,
  className,
}: {
  mood?: MaegiMood
  say: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn('flex items-center gap-3 text-left', className)}>
      <Ascii art={maegiArt(mood)} className="shrink-0 text-base" />
      <p className="relative min-w-0 flex-1 rounded-2xl bg-card px-4 py-3 text-xl font-bold leading-snug text-primary before:absolute before:top-1/2 before:-left-2 before:size-4 before:-translate-y-1/2 before:rotate-45 before:bg-card">
        <span className="sr-only">매기가 말해요: </span>
        <span className="relative">{say}</span>
      </p>
    </div>
  )
}

const BADGE_TONE = {
  success: 'bg-success text-success-foreground',
  notice: 'bg-notice text-notice-foreground',
  info: 'bg-accent text-accent-foreground',
  neutral: 'bg-muted text-muted-foreground ring-1 ring-edge ring-inset',
}

/** 상태를 알리는 배지. 색만으로 알리지 않도록 글자를 꼭 넣는다. */
export function Badge({
  tone,
  className,
  children,
}: {
  tone: keyof typeof BADGE_TONE
  className?: string
  children: React.ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1.5 rounded-2xl px-3 py-0.5 text-[1.25rem] font-bold tabular-nums [&_svg]:size-5 [&_svg]:shrink-0',
        BADGE_TONE[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}

export function ExampleTag({ className }: { className?: string }) {
  return (
    <Badge tone="neutral" className={cn('shrink-0', className)}>
      예시
    </Badge>
  )
}

export function ScreenTitle({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h1
        data-screen-title
        tabIndex={-1}
        className="text-balance text-[30px] font-black leading-tight text-primary outline-none"
      >
        {children}
      </h1>
      {sub && <p className="text-pretty text-xl leading-relaxed">{sub}</p>}
    </div>
  )
}

export function DemoBox({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section
      aria-label="시연용"
      className={cn(
        'flex flex-col gap-3 rounded-2xl border-2 border-dashed border-edge bg-card p-4',
        className,
      )}
    >
      <p className="text-xl font-bold">시연용 (발표에서만 쓰는 버튼)</p>
      {children}
    </section>
  )
}

export function InfoList({ rows }: { rows: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="flex flex-col divide-y divide-line rounded-2xl border-2 border-primary bg-card px-4">
      {rows.map((row) => (
        <div key={row.label} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
          <dt className="text-xl text-muted-foreground">{row.label}</dt>
          <dd className="text-xl font-bold leading-relaxed tabular-nums">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** 줄이 바뀌어도 대진이 갈라지지 않게 한다. */
export function GameLine({ game }: { game: Game }) {
  return (
    <>
      {game.dateLabel} {game.timeLabel} <span className="inline-block">롯데 대 {game.opponent}</span>
    </>
  )
}

export function ScreenBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('flex flex-col gap-6 px-5 pt-5 pb-8 max-[22rem]:px-4', className)}>{children}</div>
}
