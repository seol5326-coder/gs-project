import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { maegiArt, type MaegiMood } from './ascii'

type BigButtonProps = React.ComponentProps<typeof Button> & {
  tone?: 'primary' | 'outline' | 'danger' | 'accent'
}

export function BigButton({ tone = 'primary', className, ...props }: BigButtonProps) {
  return (
    <Button
      className={cn(
        'h-auto min-h-14 w-full whitespace-normal rounded-2xl px-5 py-3 text-xl font-bold leading-snug [&_svg:not([class*=size-])]:size-6',
        tone === 'primary' && 'bg-primary text-primary-foreground hover:bg-primary/90',
        tone === 'outline' &&
          'border-2 border-primary bg-card text-primary hover:bg-background',
        tone === 'danger' &&
          'border-2 border-destructive bg-card text-destructive hover:bg-background',
        tone === 'accent' && 'bg-accent text-accent-foreground hover:bg-accent/90',
        'disabled:opacity-100 disabled:border-2 disabled:border-dashed disabled:border-foreground disabled:bg-background disabled:text-foreground',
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
        'relative flex flex-col items-center gap-3 overflow-hidden rounded-2xl border-4 border-double border-meme-foreground/40 bg-meme px-4 py-5 text-center text-meme-foreground',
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
      <p className="relative min-w-0 flex-1 rounded-2xl bg-background px-4 py-3 text-xl font-bold leading-snug text-primary before:absolute before:top-1/2 before:-left-2 before:size-4 before:-translate-y-1/2 before:rotate-45 before:bg-background">
        <span className="sr-only">매기가 말해요: </span>
        <span className="relative">{say}</span>
      </p>
    </div>
  )
}

export function ExampleTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-md border-2 border-primary px-2 py-0.5 text-xl font-bold text-primary',
        className,
      )}
    >
      예시
    </span>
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
        'flex flex-col gap-3 rounded-2xl border-2 border-dashed border-foreground bg-card p-4',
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
    <dl className="flex flex-col divide-y-2 divide-background rounded-2xl border-2 border-primary bg-card">
      {rows.map((row) => (
        <div key={row.label} className="flex flex-col gap-1 px-4 py-3">
          <dt className="text-xl font-bold text-primary">{row.label}</dt>
          <dd className="text-xl font-medium leading-relaxed">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function ScreenBody({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn('flex flex-col gap-6 px-4 pt-4 pb-8', className)}>{children}</div>
}
