'use client'

import { PRICES, totalFor, won } from '@/lib/senior-data'
import { ONE_PERSON, TWO_PEOPLE } from '../ascii'
import { ticketsLabel, useSenior } from '../store'
import { Ascii, ScreenBody, ScreenTitle } from '../ui'

export function CountScreen() {
  const { state, actions } = useSenior()

  const options = [
    {
      count: 1 as const,
      label: '한 명',
      meme: '고독한 직관가',
      art: ONE_PERSON,
      tickets: ticketsLabel(1),
    },
    {
      count: 2 as const,
      label: '두 명',
      meme: '효도 원정대',
      art: TWO_PEOPLE,
      tickets: ticketsLabel(2),
    },
  ]

  return (
    <ScreenBody>
      <ScreenTitle>몇 분이 가세요?</ScreenTitle>

      <div className="flex flex-col gap-4">
        {options.map((o) => (
          <button
            key={o.count}
            type="button"
            onClick={() => actions.chooseCount(o.count)}
            aria-pressed={state.count === o.count}
            className="flex flex-col overflow-hidden rounded-2xl border-2 border-primary bg-card text-left hover:bg-muted"
          >
            <div data-meme className="flex items-center gap-4 bg-meme px-4 py-4 text-meme-foreground">
              <Ascii art={o.art} className="text-3xl" />
              <span className="text-xl font-black">“{o.meme}”</span>
            </div>
            <div className="flex flex-col gap-1 px-4 py-4">
              <span className="text-3xl font-black text-primary">{o.label}</span>
              <span className="text-xl">{o.tickets}</span>
              <span className="text-2xl font-black tabular-nums">{won(totalFor(o.count))} (예시)</span>
            </div>
          </button>
        ))}
      </div>

      <p className="rounded-2xl bg-muted px-4 py-3 text-xl leading-relaxed">
        같이 가는 가족은 등록하지 않아도 돼요
      </p>
      <p className="text-xl leading-relaxed">
        시니어 표 {won(PRICES.senior)} · 동반 가족 표 {won(PRICES.companion)}
      </p>
    </ScreenBody>
  )
}
