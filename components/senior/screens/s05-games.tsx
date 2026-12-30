'use client'

import { CircleCheck, Clock, X } from 'lucide-react'
import { GAMES, remainingSeats } from '@/lib/senior-data'
import { SeasonArt } from '../art'
import { useSenior } from '../store'
import { Badge, BigButton, ExampleTag, MemeRule, ScreenBody, ScreenTitle } from '../ui'
import { cn } from '@/lib/utils'

const SEASONS = [
  { id: 'spring', name: '봄', line: '봄데' },
  { id: 'summer', name: '여름', line: '음..' },
  { id: 'autumn', name: '가을', line: '내년에' },
  { id: 'winter', name: '겨울', line: '표는?' },
] as const

export function GamesScreen() {
  const { state, actions } = useSenior()
  return (
    <ScreenBody>
      <figure data-meme className="flex flex-col gap-3 rounded-2xl bg-meme p-3 text-center text-meme-foreground">
        <ul className="grid grid-cols-2 gap-2">
          {SEASONS.map((s) => (
            <li
              key={s.id}
              className="flex flex-col items-center gap-1 rounded-xl bg-card px-2 py-3"
            >
              <span className="text-xl font-bold">{s.name}</span>
              <SeasonArt season={s.id} className="max-h-[84px] w-full" />
              <span className="text-xl font-black">{s.line}</span>
            </li>
          ))}
        </ul>
        <figcaption className="text-pretty text-xl font-black leading-snug">
          성적은 몰라도 직관은 사계절 제철
          <MemeRule />
        </figcaption>
      </figure>

      <ScreenTitle>어느 경기를 보실까요?</ScreenTitle>
      <div className="-mt-3 flex items-center gap-2">
        <p className="text-xl">사직야구장 홈경기</p>
        <ExampleTag />
      </div>

      <ul className="flex flex-col gap-4">
        {GAMES.map((g) => {
          const ticket = state.tickets.find((t) => t.gameId === g.id)
          return (
          <li
            key={g.id}
            className={cn(
              'flex flex-col gap-3 rounded-2xl border-2 bg-card p-4',
              g.status === 'open' ? 'border-primary' : 'border-line',
            )}
          >
            <div className="flex flex-col gap-1">
              <p className="text-2xl font-black text-primary">{g.dateLabel}</p>
              <p className="text-xl font-bold">
                {g.timeLabel} · 롯데 대 {g.opponent}
              </p>
              {g.status === 'open' && (
                <Badge tone="success" className="mt-1">
                  <CircleCheck aria-hidden="true" />
                  남은 자리 {remainingSeats(state.tickets)}석
                </Badge>
              )}
            </div>
            {g.status === 'open' && !ticket && (
              <BigButton tone="cta" onClick={() => actions.chooseGame(g.id)}>이 경기 고르기</BigButton>
            )}
            {ticket && (
              <>
                <p className="text-xl font-bold">이미 예매했어요</p>
                <BigButton tone="outline" onClick={() => actions.openTicket(ticket.id)}>
                  예매한 표 보기
                </BigButton>
              </>
            )}
            {g.status === 'closed' && !ticket && (
              <BigButton tone="outline" onClick={() => actions.go('10')} className="border-dashed border-edge text-foreground">
                앱 판매가 끝났어요. 매표소에서 확인해 주세요
              </BigButton>
            )}
            {g.status === 'soldout' && (
              <BigButton tone="outline" onClick={() => actions.show('soldOut')} className="border-dashed border-edge text-foreground">
                <X aria-hidden="true" />
                모두 팔렸어요
              </BigButton>
            )}
            {g.status === 'upcoming' && (
              <p className="flex min-h-14 items-center justify-center gap-2 rounded-lg bg-notice px-4 py-3 text-center text-notice-foreground text-xl font-bold">
                <Clock aria-hidden="true" className="size-6 shrink-0" />
                아직 안 열렸어요. {g.opensLabel}에 열려요
              </p>
            )}
          </li>
          )
        })}
      </ul>
    </ScreenBody>
  )
}
