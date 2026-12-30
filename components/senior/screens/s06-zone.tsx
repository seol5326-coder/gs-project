'use client'

import { ZONES, availableSeats } from '@/lib/senior-data'
import { FIELD } from '../ascii'
import { useSenior } from '../store'
import { Ascii, ScreenBody, ScreenTitle } from '../ui'
import { cn } from '@/lib/utils'

export function ZoneScreen() {
  const { state, actions } = useSenior()
  const need = state.count ?? 1

  return (
    <ScreenBody>
      <figure className="flex flex-col gap-3 rounded-2xl bg-meme p-4 text-meme-foreground">
        <figcaption data-meme className="text-center text-2xl font-black">오늘은 어느 자리가 명당일까요?</figcaption>
        <div className="flex items-center justify-center gap-4" aria-hidden="true">
          <div className="grid grid-cols-1 gap-1.5">
            {ZONES.map((z) => (
              <span
                key={z.id}
                className="flex h-9 w-16 items-center justify-center rounded-md bg-primary text-primary-foreground text-xl font-black"
              >
                {z.id}
              </span>
            ))}
          </div>
          <Ascii art={FIELD} className="text-2xl" />
        </div>
        <p className="sr-only">위에서 본 야구장 그림. 왼쪽 관중석에 가, 나, 다, 라 구역이 차례로 있어요.</p>
        <p className="text-center text-xl">구역 위치는 예시예요</p>
      </figure>

      <ScreenTitle sub={`${need}명이 앉을 자리가 있는 구역을 골라 주세요`}>
        어느 구역에 앉으실까요?
      </ScreenTitle>

      <div className="grid grid-cols-2 gap-3">
        {ZONES.map((z) => {
          const left = availableSeats(z, state.tickets).length
          const short = left < need
          return (
            <button
              key={z.id}
              type="button"
              disabled={short}
              onClick={() => actions.chooseZone(z.id)}
              className={cn(
                'flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border-2 px-2 py-3',
                short
                  ? 'border-dashed border-edge bg-muted text-muted-foreground'
                  : 'border-primary bg-card text-primary hover:bg-accent',
              )}
            >
              <span className="text-3xl font-black">{z.id}구역</span>
              <span className={cn('rounded-lg px-1.5 text-[1.25rem] font-bold tracking-tight', !short && 'bg-success text-success-foreground')}>{short ? '자리가 모자라요' : `남은 자리 ${left}석`}</span>
            </button>
          )
        })}
      </div>
    </ScreenBody>
  )
}
