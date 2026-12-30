'use client'

import Link from 'next/link'
import { GENERAL_GAMES } from '@/lib/senior-data'
import { StadiumArt } from '../art'
import { useSenior } from '../store'
import { ExampleTag } from '../ui'

export function LotteAppScreen() {
  const { actions } = useSenior()
  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between bg-primary px-5 py-3 text-primary-foreground">
        <h1 data-screen-title tabIndex={-1} className="text-2xl font-black outline-none">
          롯데 앱 예매
        </h1>
        <ExampleTag />
      </div>
      <p className="bg-notice px-5 py-2 text-center text-xl font-bold leading-snug text-balance text-notice-foreground">
        대학 과제용 시제품이며 롯데자이언츠의 공식 서비스가 아닙니다
      </p>

      <figure data-meme className="relative bg-primary text-center text-primary-foreground">
        <div className="relative aspect-[360/262] max-h-[262px] w-full overflow-hidden">
          <StadiumArt
            label="조명이 켜진 야간 야구장과 가득 찬 관중석"
            className="absolute inset-0 size-full"
          />
          <p className="relative pt-7 text-[132px] font-black leading-none tracking-tighter">마!</p>
        </div>
        <figcaption className="bg-art-grass px-4 pb-3 text-2xl leading-snug font-black text-balance">표 끊기, 뭐 이리 어렵노!</figcaption>
      </figure>

      <div className="flex flex-col gap-6 px-5 py-6 max-[22rem]:px-4">
        <button
          type="button"
          onClick={actions.startQueue}
          className="flex min-h-28 flex-col items-center justify-center gap-1 rounded-2xl bg-cta px-5 py-5 text-cta-foreground transition-colors duration-[120ms] ease-out hover:bg-cta/90"
        >
          <span className="text-4xl font-black">시니어 예매</span>
          <span className="text-xl">
            만 65세 이상 · <span className="inline-block">큰 글씨 · 쉬운 단계</span>
          </span>
        </button>

        <section aria-labelledby="general-title" className="flex flex-col gap-2">
          <h2 id="general-title" className="text-xl font-bold">
            일반 예매 (예시 일정)
          </h2>
          <ul className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-card">
            {GENERAL_GAMES.map((g) => (
              <li key={g.date} className="flex items-center justify-between gap-2 px-4 py-3">
                <div className="flex flex-col">
                  <span className="text-xl font-bold">{g.match}</span>
                  <span className="text-xl">{g.date}</span>
                </div>
                <span className="text-xl text-muted-foreground">{g.label}</span>
              </li>
            ))}
          </ul>
          <p className="text-xl">일반 예매 목록은 모양만 있어요.</p>
        </section>

        <Link
          href="/guestbook"
          className="flex min-h-14 items-center justify-center self-center rounded-lg border-2 border-primary bg-card px-5 text-xl font-bold text-primary hover:bg-accent"
        >
          방명록 남기기
        </Link>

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
