'use client'

import { ROWS, SEATS_PER_ROW, availableSeats, getZone, seatLabel, seatsLabel } from '@/lib/senior-data'
import { cn } from '@/lib/utils'
import { useSenior } from '../store'
import { BigButton, ScreenBody, ScreenTitle } from '../ui'

type SeatState = 'open' | 'sold' | 'mine' | 'family'

const SEAT_STYLE: Record<SeatState, string> = {
  open: 'border-primary bg-card text-primary hover:bg-background',
  sold: 'border-dashed border-foreground bg-background text-foreground',
  mine: 'border-primary bg-primary text-primary-foreground',
  family: 'border-primary bg-accent text-accent-foreground',
}

const SEAT_WORD: Record<SeatState, string> = {
  open: '고를 수 있음',
  sold: '팔림',
  mine: '내 자리',
  family: '동반 가족 자리',
}

function Grape({
  state,
  label,
  onPress,
  pressed,
  ariaLabel,
}: {
  state: SeatState
  label: string
  onPress: () => void
  pressed: boolean
  ariaLabel: string
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-pressed={pressed}
      aria-label={ariaLabel}
      className={cn(
        'flex size-12 shrink-0 items-center justify-center rounded-full border-[3px] font-black transition-colors',
        label.length > 1 ? 'text-base' : 'text-xl',
        SEAT_STYLE[state],
      )}
    >
      {label}
    </button>
  )
}

function Legend() {
  const items: { state: SeatState; mark: string }[] = [
    { state: 'open', mark: '3' },
    { state: 'sold', mark: 'X' },
    { state: 'mine', mark: '나' },
    { state: 'family', mark: '가족' },
  ]
  return (
    <ul aria-label="자리 표시 설명" className="grid grid-cols-2 gap-2">
      {items.map((i) => (
        <li key={i.state} className="flex items-center gap-2 text-xl">
          <span
            aria-hidden="true"
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-full border-[3px] font-black',
              i.mark.length > 1 ? 'text-sm' : 'text-lg',
              SEAT_STYLE[i.state],
            )}
          >
            {i.mark}
          </span>
          {i.state === 'open' ? '번호: 고를 수 있음' : `${i.mark}: ${SEAT_WORD[i.state]}`}
        </li>
      ))}
    </ul>
  )
}

export function SeatsScreen() {
  const { state, actions } = useSenior()
  const zone = getZone(state.zone)
  const need = state.count ?? 1
  const picked = state.seats
  const remaining = need - picked.length
  const done = remaining === 0

  if (!zone) return null
  const available = new Set(availableSeats(zone, state.tickets))

  const seatState = (id: string): SeatState => {
    const idx = picked.indexOf(id)
    if (idx === 0) return 'mine'
    if (idx === 1) return 'family'
    return available.has(id) ? 'open' : 'sold'
  }

  const press = (id: string) => {
    const s = seatState(id)
    if (s === 'mine' || s === 'family') {
      actions.setSeats(picked.filter((p) => p !== id))
      return
    }
    if (s === 'sold') {
      actions.show('seatTaken')
      return
    }
    if (done) {
      actions.show('seatFull')
      return
    }
    actions.setSeats([...picked, id])
  }

  return (
    <ScreenBody className="pb-0">
      <p className="rounded-2xl bg-meme px-4 py-3 text-center text-2xl font-black text-meme-foreground">
        이 포도, 따 가이소
      </p>

      <ScreenTitle
        sub={need === 2 ? '내 자리 1개, 같이 갈 가족 자리 1개를 골라 주세요' : '내 자리 1개를 골라 주세요'}
      >
        {zone.id}구역, 어느 자리에 앉으실까요?
      </ScreenTitle>

      <Legend />

      <section aria-label={`${zone.id}구역 좌석표`} className="flex flex-col items-center">
        <div aria-hidden="true" className="relative flex h-14 w-full items-end justify-center">
          <span className="h-12 w-3 -rotate-12 rounded-full bg-primary" />
          <span className="absolute bottom-6 left-1/2 ml-2 h-9 w-16 rotate-[-18deg] rounded-[0_100%_0_100%] border-[3px] border-primary bg-accent" />
        </div>
        <div className="flex flex-col gap-1.5 rounded-t-[48px] rounded-b-[120px] border-4 border-primary bg-background px-2 pt-4 pb-10">
          {Array.from({ length: ROWS }, (_, r) => {
            const row = r + 1
            const even = row % 2 === 0
            return (
              <div key={row} role="group" aria-label={`${row}열`} className="flex items-center gap-1">
                <span aria-hidden="true" className="w-9 shrink-0 text-right text-lg font-bold whitespace-nowrap">
                  {row}열
                </span>
                <div className={cn('flex gap-1.5', even ? 'pl-[27px]' : 'pr-[27px]')}>
                  {Array.from({ length: SEATS_PER_ROW }, (_, n) => {
                    const id = `${row}-${n + 1}`
                    const s = seatState(id)
                    const label = s === 'open' ? String(n + 1) : s === 'sold' ? 'X' : s === 'mine' ? '나' : '가족'
                    return (
                      <Grape
                        key={id}
                        state={s}
                        label={label}
                        pressed={s === 'mine' || s === 'family'}
                        ariaLabel={`${seatLabel(id)}, ${SEAT_WORD[s]}`}
                        onPress={() => press(id)}
                      />
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <div className="sticky bottom-0 -mx-4 mt-2 flex flex-col gap-3 border-t-2 border-primary bg-card px-4 pt-3 pb-4">
        {done && (
          <p
            key={picked.join('|')}
            aria-hidden="true"
            className="stamp-slam rounded-xl border-4 border-double border-primary bg-accent px-2 py-1 text-center text-xl font-black text-accent-foreground"
          >
            이.선.좌 “이제 선생님 좌석”
          </p>
        )}
        <div aria-live="polite" className="flex flex-col gap-1">
          {done ? (
            <>
              <p className="sr-only">이.선.좌, 이제 선생님 좌석</p>
              <p className="text-xl font-bold">고른 자리: {seatsLabel(zone.id, picked)}</p>
            </>
          ) : (
            <p className="text-xl font-bold">자리를 {remaining}개 더 골라 주세요</p>
          )}
        </div>
        <BigButton disabled={!done} onClick={() => actions.go('7')}>
          이 자리로 할게요
        </BigButton>
      </div>
    </ScreenBody>
  )
}
