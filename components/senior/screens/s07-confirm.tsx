'use client'

import { SENIOR, getGame, seatsLabel, totalFor, won } from '@/lib/senior-data'
import { cn } from '@/lib/utils'
import { HAPPY_FACE } from '../ascii'
import { ticketsLabel, useSenior } from '../store'
import { BigButton, InfoList, MemeCard, ScreenBody, ScreenTitle } from '../ui'

export function ConfirmScreen() {
  const { state, actions } = useSenior()
  const game = getGame(state.gameId)
  const count = state.count ?? 1
  const zone = state.zone ?? '나'
  const total = totalFor(count)

  const recipients = [
    { id: 'self', label: `${SENIOR.name} 님 (본인)` },
    ...state.family.map((f) => ({ id: f.id, label: `${f.relation} ${f.name} 님` })),
  ]

  return (
    <ScreenBody>
      <MemeCard art={HAPPY_FACE} line="참 잘 고르셨습니더!">
        <span className="sr-only">흐뭇하게 웃는 얼굴 그림</span>
      </MemeCard>

      <ScreenTitle>맞는지 확인해 주세요</ScreenTitle>

      <InfoList
        rows={[
          { label: '경기', value: game ? `${game.dateLabel} ${game.timeLabel} 롯데 대 ${game.opponent}` : '' },
          { label: '자리', value: seatsLabel(zone, state.seats) },
          { label: '표', value: ticketsLabel(count) },
          { label: '낼 돈', value: <span className="text-2xl font-black">{won(total)} (예시)</span> },
        ]}
      />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-xl font-bold text-primary">표 받을 사람</legend>
        {recipients.map((r) => {
          const active = state.recipientId === r.id
          return (
            <label
              key={r.id}
              className={cn(
                'flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border-2 border-primary px-4 text-xl font-bold',
                active ? 'bg-primary text-primary-foreground' : 'bg-card text-primary',
              )}
            >
              <input
                type="radio"
                name="recipient"
                value={r.id}
                checked={active}
                onChange={() => actions.setRecipient(r.id)}
                className="size-6 accent-accent"
              />
              {r.label}
            </label>
          )
        })}
        {state.family.length === 0 && (
          <p className="text-xl leading-relaxed">가족을 등록하면 가족이 표를 받을 수도 있어요</p>
        )}
      </fieldset>

      <div className="flex flex-col gap-2">
        <BigButton onClick={actions.pay} className="min-h-16 text-2xl">
          {won(total)} 결제하기
        </BigButton>
        <p className="text-center text-xl">시제품이라 돈이 나가지 않아요</p>
      </div>
    </ScreenBody>
  )
}
