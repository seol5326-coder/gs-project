'use client'

import { ChevronRight } from 'lucide-react'
import { getGame, seatsLabel } from '@/lib/senior-data'
import { NoTicketArt } from '../art'
import { useSenior, type Ticket } from '../store'
import { Badge, BigButton, ScreenBody, ScreenTitle } from '../ui'

export function MyTicketsScreen() {
  const { state, actions } = useSenior()
  const empty = state.tickets.length === 0
  const statusWord = (t: Ticket) =>
    t.received ? '받음' : state.within24h ? '받을 수 있음' : '아직 못 받음'

  return (
    <ScreenBody>
      <figure data-meme className="rounded-2xl bg-meme">
        <div className="px-4 py-5 text-center text-meme-foreground">
          {empty && <NoTicketArt label="매기가 빈 표 옆에서 우는 그림" className="mb-2 h-[130px] w-full" />}
          <p className="text-2xl font-black leading-snug text-balance">
            {empty ? '1화부터 없는 이야기' : '이것은 내가 직관러가 되기까지의 이야기다'}
          </p>
        </div>
      </figure>

      <ScreenTitle>내 표 보기</ScreenTitle>

      {empty ? (
        <div className="flex flex-col gap-4">
          <p className="text-xl">아직 예매한 표가 없어요</p>
          <BigButton onClick={actions.startBooking}>표 예매하기</BigButton>
        </div>
      ) : (
        <ul className="flex flex-col gap-4">
          {state.tickets.map((t, i) => {
            const game = getGame(t.gameId)
            return (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => actions.openTicket(t.id)}
                  className="flex w-full items-stretch overflow-hidden rounded-2xl border-2 border-primary bg-card text-left hover:bg-muted"
                >
                  <span data-meme className="flex w-14 shrink-0 flex-col items-center justify-center bg-primary px-2 text-center text-primary-foreground">
                    <span className="text-xl">제</span>
                    <span className="text-3xl font-black">{i + 1}</span>
                    <span className="text-xl">화</span>
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-1 py-3 pr-1 pl-3">
                    <span className="text-xl font-black text-primary">
                      {game?.dateLabel} {game?.timeLabel}
                    </span>
                    <span className="text-xl">롯데 대 {game?.opponent}</span>
                    <span className="text-xl">{seatsLabel(t.zone, t.seats)}</span>
                    <Badge tone={t.received || state.within24h ? 'success' : 'neutral'}>상태: {statusWord(t)}</Badge>
                    {!t.received && !state.within24h && (
                      <span className="text-xl">{game?.ticketOpenLabel}부터 받아요</span>
                    )}
                  </span>
                  <span className="flex items-center pr-3 text-primary">
                    <ChevronRight aria-hidden="true" className="size-6" />
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </ScreenBody>
  )
}
