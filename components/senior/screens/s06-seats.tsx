'use client'

import { ROWS, SEATS_PER_ROW, availableSeats, getZone, seatLabel, seatsLabel } from '@/lib/senior-data'
import { cn } from '@/lib/utils'
import { useSenior } from '../store'
import { BigButton, ScreenBody, ScreenTitle } from '../ui'

type SeatState = 'open' | 'sold' | 'mine' | 'family'

const SEAT_STYLE: Record<SeatState, string> = {
  open: 'border-primary bg-card text-primary hover:bg-accent',
  sold: 'border-dashed border-edge bg-muted text-muted-foreground',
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
  spokenLabel,
}: {
  state: SeatState
  label: string
  onPress: () => void
  pressed: boolean
  spokenLabel: string
}) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-pressed={pressed}
      className={cn(
        'relative flex aspect-square max-w-12 min-w-0 flex-1 items-center justify-center rounded-full border-[3px] text-[20px] font-black whitespace-nowrap transition-colors',
        label.length > 1 && 'tracking-tighter',
        SEAT_STYLE[state],
      )}
    >
      <span aria-hidden="true">{label}</span>
      <span className="sr-only">{spokenLabel}</span>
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
    <ul aria-label="자리 표시 설명" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-2">
      {items.map((i) => (
        <li key={i.state} className="flex items-center gap-2 text-xl">
          <span
            aria-hidden="true"
            className={cn(
              'flex size-[48px] shrink-0 items-center justify-center rounded-full border-[3px] text-[20px] font-black whitespace-nowrap',
              i.mark.length > 1 && 'tracking-tighter',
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
      <p data-meme className="rounded-2xl bg-meme px-4 py-3 text-center text-2xl font-black text-meme-foreground">
        이 포도, 따 가이소
      </p>

      <ScreenTitle
        sub={need === 2 ? '내 자리 1개, 같이 갈 가족 자리 1개를 골라 주세요' : '내 자리 1개를 골라 주세요'}
      >
        {zone.id}구역, 어느 자리에 앉으실까요?
      </ScreenTitle>

      <Legend />

      {/* 좌석표는 그림이라 px로 그리고, 화면이 좁으면 자리와 엇갈림 폭을 줄여 잘리지 않게 한다. */}
      <section aria-label={`${zone.id}구역 좌석표`} className="-mx-3 flex flex-col items-center max-[22rem]:-mx-2">
        <div aria-hidden="true" className="relative flex h-14 w-full items-end justify-center">
          <span className="h-12 w-3 -rotate-12 rounded-full bg-primary" />
          <span className="absolute bottom-6 left-1/2 ml-2 h-9 w-16 rotate-[-18deg] rounded-[0_100%_0_100%] border-[3px] border-primary bg-success" />
        </div>
        <div className="w-full max-w-[372px] rounded-t-[48px] rounded-b-[96px] border-4 border-primary bg-card px-2 pt-4 pb-12">
          <div className="@container flex flex-col gap-1.5">
          {Array.from({ length: ROWS }, (_, r) => {
            const row = r + 1
            const even = row % 2 === 0
            return (
              <div key={row} role="group" aria-label={`${row}열`} className="flex items-center gap-1">
                <span aria-hidden="true" className="w-[42px] shrink-0 text-right text-[20px] tracking-tighter font-bold whitespace-nowrap">
                  {row}열
                </span>
                <div className={cn('flex min-w-0 flex-1 gap-1', even ? 'pl-[clamp(0px,100cqw-302px,26px)]' : 'pr-[clamp(0px,100cqw-302px,26px)]')}>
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
                        spokenLabel={`${seatLabel(id)}, ${SEAT_WORD[s]}`}
                        onPress={() => press(id)}
                      />
                    )
                  })}
                </div>
              </div>
            )
          })}
          </div>
        </div>
      </section>

      {/* 화면이 낮거나 글자가 크면 좌석표를 덮지 않도록 고정하지 않는다. */}
      <div className="bottom-0 [@media(min-height:40rem)]:sticky -mx-5 mt-2 flex flex-col gap-3 border-t-2 border-line bg-card px-5 pt-3 pb-4 max-[22rem]:-mx-4 max-[22rem]:px-4">
        {done && (
          <p
            key={picked.join('|')}
            data-meme
            aria-hidden="true"
            className="stamp-slam rounded-xl border-4 border-double border-primary bg-accent px-2 py-1 text-center text-xl font-black text-accent-foreground"
          >
            이.선.좌 “이제 선생님 좌석”
          </p>
        )}
        <div aria-live="polite" className="flex flex-col gap-1">
          {done ? (
            <>
              <p data-meme className="sr-only">이.선.좌, 이제 선생님 좌석</p>
              <p className="text-xl font-bold">고른 자리: {seatsLabel(zone.id, picked)}</p>
            </>
          ) : (
            <p className="text-xl font-bold">자리를 {remaining}개 더 골라 주세요</p>
          )}
        </div>
        <BigButton tone="cta" className="min-h-14" disabled={!done} onClick={() => actions.go('7')}>
          이 자리로 할게요
        </BigButton>
      </div>
    </ScreenBody>
  )
}
