'use client'

import { getGame, seatsLabel, totalFor, won } from '@/lib/senior-data'
import { cn } from '@/lib/utils'
import { PraiseArt } from '../art'
import { ticketsLabel, useSenior } from '../store'
import { BigButton, GameLine, InfoList, MemeCard, ScreenBody, ScreenTitle } from '../ui'

export function ConfirmScreen() {
  const { state, actions } = useSenior()
  const game = getGame(state.gameId)
  const count = state.count ?? 1
  const zone = state.zone ?? '나'
  const total = totalFor(count)

  const recipients = [
    { id: 'self', label: `${state.senior.name} 님 (본인)` },
    ...state.family.map((f) => ({ id: f.id, label: `${f.relation} ${f.name} 님` })),
  ]

  return (
    <ScreenBody>
      <MemeCard
        art={<PraiseArt label="매기가 칭찬 도장 옆에서 웃는 그림" />}
        line="참 잘 고르셨습니더!"
      />

      <ScreenTitle>맞는지 확인해 주세요</ScreenTitle>

      <InfoList
        rows={[
          { label: '경기', value: game && <GameLine game={game} /> },
          { label: '자리', value: seatsLabel(zone, state.seats) },
          { label: '표', value: ticketsLabel(count) },
          { label: '낼 돈', value: <span className="text-[1.875rem] font-black text-cta">{won(total)} (예시)</span> },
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
                'flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border-2 px-4 py-2 text-xl font-bold text-primary',
                active ? 'border-primary bg-accent' : 'border-edge bg-card',
              )}
            >
              <input
                type="radio"
                name="recipient"
                value={r.id}
                checked={active}
                onChange={() => actions.setRecipient(r.id)}
                className="size-7 shrink-0 accent-primary"
              />
              <span className="min-w-0 [overflow-wrap:anywhere]">{r.label}</span>
            </label>
          )
        })}
        {state.family.length === 0 && (
          <p className="text-xl leading-relaxed">가족을 등록하면 가족이 표를 받을 수도 있어요</p>
        )}
      </fieldset>

      <div className="flex flex-col gap-2">
        <BigButton tone="cta" onClick={actions.pay}>
          {won(total)} 결제하기
        </BigButton>
        <p className="text-center text-xl">시제품이라 돈이 나가지 않아요</p>
      </div>
    </ScreenBody>
  )
}
