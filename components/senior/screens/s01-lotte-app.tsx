'use client'

import { GENERAL_GAMES } from '@/lib/senior-data'
import { SCOREBOARD_EDGE } from '../ascii'
import { useSenior } from '../store'
import { Ascii, ExampleTag } from '../ui'

export function LotteAppScreen() {
  const { actions } = useSenior()
  return (
    <div className="flex flex-col">
      <p className="bg-foreground px-4 py-2 text-center text-xl font-bold leading-relaxed text-card">
        대학 과제용 시제품이며 롯데자이언츠의 공식 서비스가 아닙니다
      </p>

      <div className="flex items-center justify-between bg-card px-4 py-3">
        <h1 data-screen-title tabIndex={-1} className="text-xl font-black text-primary outline-none">
          롯데 앱 예매
        </h1>
        <ExampleTag />
      </div>

      <figure data-meme className="flex flex-col items-center gap-2 bg-meme px-4 py-8 text-center text-meme-foreground">
        <Ascii art={SCOREBOARD_EDGE} className="text-xl" />
        <p className="text-[132px] font-black leading-none tracking-tighter">마!</p>
        <Ascii art={SCOREBOARD_EDGE} className="text-xl" />
        <figcaption className="text-2xl font-black">표 끊기, 뭐 이리 어렵노!</figcaption>
      </figure>

      <div className="flex flex-col gap-6 px-4 py-6">
        <button
          type="button"
          onClick={actions.startQueue}
          className="flex min-h-28 flex-col items-center justify-center gap-1 rounded-3xl bg-primary px-5 py-5 text-primary-foreground shadow-[0_6px_0_0_var(--accent)] hover:bg-primary/90 active:translate-y-1 active:shadow-[0_2px_0_0_var(--accent)]"
        >
          <span className="text-4xl font-black">시니어 예매</span>
          <span className="text-xl">만 65세 이상 · 큰 글씨 · 쉬운 단계</span>
        </button>

        <section aria-labelledby="general-title" className="flex flex-col gap-2">
          <h2 id="general-title" className="text-xl font-bold">
            일반 예매 (예시 일정)
          </h2>
          <ul className="flex flex-col divide-y divide-foreground/20 rounded-xl border border-foreground/30 bg-card">
            {GENERAL_GAMES.map((g) => (
              <li key={g.date} className="flex items-center justify-between gap-2 px-3 py-2">
                <div className="flex flex-col">
                  <span className="text-xl font-bold">{g.match}</span>
                  <span className="text-xl">{g.date}</span>
                </div>
                <span className="rounded-md border border-foreground/40 px-2 py-1 text-xl">{g.label}</span>
              </li>
            ))}
          </ul>
          <p className="text-xl">일반 예매 목록은 모양만 있어요.</p>
        </section>

        <button
          type="button"
          onClick={actions.askReset}
          className="self-center rounded-lg px-3 py-2 text-xl underline underline-offset-4"
        >
          처음 상태로 되돌리기 (시연용)
        </button>
      </div>
    </div>
  )
}
