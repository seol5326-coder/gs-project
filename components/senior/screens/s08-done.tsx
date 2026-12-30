'use client'

import { CircleCheck } from 'lucide-react'
import { SENIOR, getGame, seatsLabel, won } from '@/lib/senior-data'
import { CHEERING } from '../ascii'
import { recipientLabel, ticketsLabel, useSenior } from '../store'
import { BigButton, GameLine, InfoList, MemeCard, ScreenBody, ScreenTitle } from '../ui'

export function DoneScreen() {
  const { state, actions } = useSenior()
  const ticket = state.tickets.find((t) => t.id === state.currentTicketId)
  const game = getGame(ticket?.gameId ?? null)

  if (!ticket || !game) {
    return (
      <ScreenBody>
        <ScreenTitle>예매 내용이 없어요</ScreenTitle>
        <BigButton onClick={actions.home}>처음으로 가기</BigButton>
      </ScreenBody>
    )
  }

  return (
    <ScreenBody>
      <MemeCard art={CHEERING} line="사직 간다는 게 숨긴다고 숨겨지는 것도 아니고">
        <span className="sr-only">사람들이 만세하는 그림</span>
      </MemeCard>

      <ScreenTitle>
        <span className="flex items-center gap-2">
          <CircleCheck aria-hidden="true" className="size-9 shrink-0 text-success-foreground" />
          예매 완료
        </span>
      </ScreenTitle>

      <InfoList
        rows={[
          { label: '경기', value: <GameLine game={game} /> },
          { label: '자리', value: seatsLabel(ticket.zone, ticket.seats) },
          { label: '표', value: ticketsLabel(ticket.count) },
          { label: '낸 돈', value: `${won(ticket.total)} (예시)` },
          { label: '표 받을 사람', value: recipientLabel(ticket.recipientId, state.family, SENIOR.name) },
        ]}
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 text-xl leading-relaxed">
        {state.within24h ? (
          <p>
            <strong>지금 바로 표를 받을 수 있어요.</strong> ‘내 표 보기’에서 표를 눌러 주세요
          </p>
        ) : (
          <p>
            티켓은 경기 시작 24시간 전부터 받을 수 있어요. <strong>{game.ticketOpenLabel}부터예요</strong>
          </p>
        )}
        <p className="rounded-lg bg-notice px-3 py-2 font-bold text-notice-foreground">
          입장할 때 시니어 본인의 신분증을 꼭 보여 주세요
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <BigButton onClick={actions.home}>처음으로 가기</BigButton>
        <BigButton tone="outline" onClick={() => actions.go('8-1')}>
          내 표 보기
        </BigButton>
        <BigButton tone="outline" onClick={() => actions.show('cancelConfirm')} className="border-destructive text-destructive">
          예매 취소
        </BigButton>
      </div>
    </ScreenBody>
  )
}
