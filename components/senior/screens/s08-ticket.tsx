'use client'

import { ArrowDown, CalendarDays, MapPin } from 'lucide-react'
import { SENIOR, getGame, seatLabel } from '@/lib/senior-data'
import { recipientLabel, useSenior } from '../store'
import { Badge, BigButton, DemoBox, Maegi, ScreenBody, ScreenTitle } from '../ui'

const BARS = [3, 1, 2, 1, 1, 3, 2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1]

function Barcode() {
  return (
    <div aria-hidden="true" className="flex h-16 items-stretch justify-center gap-[2px]">
      {BARS.map((w, i) => (
        <span key={i} className="bg-primary" style={{ width: w * 2 }} />
      ))}
    </div>
  )
}

export function TicketScreen() {
  const { state, actions } = useSenior()
  const ticket = state.tickets.find((t) => t.id === state.currentTicketId)
  const game = getGame(ticket?.gameId ?? null)

  if (!ticket || !game) {
    return (
      <ScreenBody>
        <ScreenTitle>표를 찾을 수 없어요</ScreenTitle>
        <BigButton onClick={() => actions.go('8-1')}>내 표 보기</BigButton>
      </ScreenBody>
    )
  }

  const cancelButton = (
    <BigButton
      tone="outline"
      onClick={() => actions.show('cancelConfirm')}
      className="border-destructive text-destructive"
    >
      예매 취소
    </BigButton>
  )

  if (ticket.received) {
    const [first, ...rest] = ticket.seats
    return (
      <ScreenBody>
        <p data-meme className="rounded-2xl bg-meme px-4 py-3 text-center text-2xl font-black text-meme-foreground">
          표 받았다! 사직에서 보입시더!
        </p>
        <ScreenTitle>입장권</ScreenTitle>
        <article
          aria-label="입장권"
          className="flex flex-col overflow-hidden rounded-3xl border-2 border-primary bg-card"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 bg-primary px-5 py-4 text-primary-foreground">
            <p className="text-3xl font-black">롯데 대 {game.opponent}</p>
            <Badge tone="info">{ticket.count}장</Badge>
          </div>
          <div className="relative mx-4 mt-4 flex flex-col items-center gap-1 rounded-2xl bg-accent px-3 pt-20 pb-5 text-accent-foreground">
            <p
              aria-hidden="true"
              className="absolute top-3 right-4 flex rotate-[-6deg] flex-col items-center text-xl font-black text-primary"
            >
              <span data-meme className="rounded-lg bg-primary px-2 text-primary-foreground">이 부분 진짜 감동</span>
              <ArrowDown data-meme className="size-8" />
            </p>
            <p className="text-2xl font-bold">{ticket.zone}구역</p>
            <p className="text-5xl font-black leading-tight tabular-nums">{seatLabel(first)}</p>
            {rest.map((s) => (
              <p key={s} className="text-5xl font-black leading-tight tabular-nums">
                {seatLabel(s)}
              </p>
            ))}
          </div>
          <ul className="flex flex-col gap-2 px-5 py-4 text-xl font-bold [&_svg]:size-6 [&_svg]:shrink-0 [&_svg]:text-primary">
            <li className="flex items-center gap-2">
              <CalendarDays aria-hidden="true" />
              {game.dateLabel} {game.timeLabel}
            </li>
            <li className="flex items-center gap-2">
              <MapPin aria-hidden="true" />
              사직야구장
            </li>
          </ul>
          <div className="mx-5 flex flex-col gap-2 border-t-2 border-dashed border-edge py-4">
            <Barcode />
            <p className="text-center text-xl font-bold">시제품 표라서 입장할 수 없어요</p>
          </div>
        </article>
        <p className="rounded-lg bg-notice px-3 py-2 text-center text-xl font-bold text-notice-foreground">
          시니어 본인의 신분증을 꼭 가져오세요
        </p>
        <BigButton onClick={() => actions.go('8-1')}>내 표 보기로 가기</BigButton>
        {cancelButton}
      </ScreenBody>
    )
  }

  const ready = state.within24h
  const forFamily = ticket.recipientId !== 'self'
  const viewerIsRecipient = forFamily === (state.viewMode === 'family')
  const recipient = recipientLabel(ticket.recipientId, state.family, SENIOR.name)

  return (
    <ScreenBody>
      <div data-meme className="rounded-2xl bg-meme p-4">
        <Maegi mood="serious" item="ticket" say={ready ? '인자 받으이소!' : '쪼매만 기다리이소.'} />
      </div>

      <ScreenTitle>표 받기</ScreenTitle>

      {ready && !viewerIsRecipient ? (
        <>
          <p className="rounded-2xl border-2 border-primary bg-card p-4 text-xl leading-relaxed">
            <strong>{recipient}</strong>이 받을 표예요. 표를 받으면 이 화면에서도 똑같이 볼 수 있어요
          </p>
          <DemoBox>
            <BigButton tone="outline" onClick={() => actions.setViewMode(forFamily ? 'family' : 'senior')}>
              {forFamily ? '가족으로 보기' : '시니어로 보기'}
            </BigButton>
          </DemoBox>
        </>
      ) : ready ? (
        <div className="flex flex-col gap-3">
          <p className="text-xl leading-relaxed">이제 표를 받을 수 있어요</p>
          <BigButton onClick={() => actions.receiveTicket(ticket.id)} className="min-h-16 text-2xl">
            표 받기
          </BigButton>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1 rounded-2xl border-2 border-primary bg-card p-4">
            <p className="text-xl">표를 받을 수 있는 시각</p>
            <p className="text-2xl font-black text-primary">{game.ticketOpenLabel}부터</p>
            <p className="text-xl leading-relaxed">경기 시작 24시간 전부터 받을 수 있어요</p>
          </div>
          <DemoBox>
            <BigButton tone="outline" onClick={actions.skipTo24h}>
              24시간 전으로 가기
            </BigButton>
          </DemoBox>
        </>
      )}

      {cancelButton}
    </ScreenBody>
  )
}
