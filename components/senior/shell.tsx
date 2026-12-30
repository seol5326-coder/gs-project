'use client'

import { ArrowLeft, Check, House, MessageSquareText, Phone } from 'lucide-react'
import { SCREENS, SENIOR, type ScreenId } from '@/lib/senior-data'
import { cn } from '@/lib/utils'
import { useSenior } from './store'

export function TopNav() {
  const { state, actions } = useSenior()
  const familyMode = state.viewMode === 'family' && state.family.length > 0
  return (
    <header className="shrink-0 bg-primary text-primary-foreground">
      <nav aria-label="화면 이동" className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
        <button
          type="button"
          onClick={actions.back}
          className="flex min-h-14 items-center gap-2 rounded-lg px-1 text-xl font-bold hover:bg-primary-foreground/10"
        >
          <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full bg-card text-primary">
            <ArrowLeft className="size-6" />
          </span>
          이전
        </button>
        <span className="mx-auto rounded-full border border-primary-foreground/70 px-2.5 text-[1.25rem] font-bold max-[19rem]:order-last">시제품</span>
        <button
          type="button"
          // 빠르게 두 번 눌러도 홈을 지나쳐 맨 앞 화면으로 가지 않게 한다.
          onClick={(e) => {
            if (e.detail < 2) actions.home()
          }}
          className="flex min-h-14 items-center gap-1 rounded-lg border-2 border-primary-foreground px-2.5 text-xl font-bold hover:bg-primary-foreground/10"
        >
          <House aria-hidden="true" className="size-5 max-[22rem]:hidden" />
          처음으로
        </button>
      </nav>
      {familyMode && (
        <p className="bg-accent px-4 py-2 text-center text-xl font-bold text-accent-foreground">
          {SENIOR.name} 님 대신 예매 중
        </p>
      )}
    </header>
  )
}

const STEPS = ['경기', '인원', '자리', '결제'] as const

const STEP_OF: Partial<Record<ScreenId, number>> = {
  '5': 0,
  '6-1': 1,
  '6-2': 2,
  '6-3': 2,
  '7': 3,
}

export function Progress({ screen }: { screen: ScreenId }) {
  const current = STEP_OF[screen]
  if (current === undefined) return null
  return (
    <ol aria-label="예매 단계" className="flex flex-wrap gap-2 px-5 pt-4 max-[22rem]:px-4">
      {STEPS.map((step, i) => {
        const done = i < current
        const now = i === current
        return (
          <li key={step} aria-current={now ? 'step' : undefined} className="flex flex-1 flex-col gap-1.5">
            <span aria-hidden="true" className={cn('h-2 rounded-full', done || now ? 'bg-primary' : 'bg-line')} />
            <span
              className={cn(
                'flex items-center justify-center gap-0.5 rounded-full py-0.5 text-xl whitespace-nowrap',
                now && 'bg-accent font-black text-accent-foreground',
                done && 'font-bold text-primary',
                !now && !done && 'text-muted-foreground',
              )}
            >
              {done && <Check aria-hidden="true" className="size-4 shrink-0" strokeWidth={3} />}
              {step}
              <span className="sr-only">{now ? ' (지금 단계)' : done ? ' (끝남)' : ' (남음)'}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export function HelpBar() {
  const { actions } = useSenior()
  return (
    <section aria-label="도움 받기" className="flex shrink-0 flex-col gap-2 border-t-2 border-line bg-card px-3 py-2">
      <button
        type="button"
        onClick={actions.openPhone}
        className="flex min-h-14 items-center justify-center gap-2 rounded-lg bg-help px-3 text-xl font-black text-help-foreground hover:bg-help/90"
      >
        <Phone aria-hidden="true" className="size-6" />
        전화 도움 · 사람이 받아요
      </button>
      <button
        type="button"
        onClick={() => actions.go('11')}
        className="flex min-h-11 items-center justify-center gap-2 self-center rounded-lg border-2 border-primary px-4 text-xl font-bold text-primary hover:bg-accent"
      >
        <MessageSquareText aria-hidden="true" className="size-5 shrink-0" />
        글자로 문의하기
      </button>
    </section>
  )
}

export function Shortcuts() {
  const { state, actions } = useSenior()
  return (
    <nav
      inert={state.overlay !== null}
      aria-label="검토용 화면 바로가기"
      className="hidden w-64 shrink-0 flex-col gap-3 text-primary-foreground lg:flex"
    >
      <div>
        <p className="text-xl font-black">화면 바로가기</p>
        <p className="text-base leading-relaxed">검토용 목록이에요. 휴대폰 화면에는 나오지 않아요.</p>
      </div>
      <ul className="flex flex-col gap-1">
        {SCREENS.map((s) => {
          const active = state.screen === s.id
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => actions.jump(s.id)}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex w-full items-center gap-3 rounded-lg px-3 py-1 text-left text-base',
                  active
                    ? 'bg-accent font-bold text-accent-foreground'
                    : 'hover:bg-primary-foreground/10',
                )}
              >
                <span className="w-14 shrink-0 text-xl tabular-nums">[{s.id}]</span>
                {s.name}
              </button>
            </li>
          )
        })}
      </ul>
      <button
        type="button"
        onClick={actions.askReset}
        className="mt-2 rounded-lg border-2 border-primary-foreground px-3 py-2 text-base font-bold hover:bg-primary-foreground/10"
      >
        처음 상태로 되돌리기
      </button>
    </nav>
  )
}
