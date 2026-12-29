'use client'

import { UserPlus } from 'lucide-react'
import { FAMILY_CANDIDATES, MAX_FAMILY } from '@/lib/senior-data'
import { HAND_BALL, HAND_TICKET } from '../ascii'
import { useSenior } from '../store'
import { Ascii, BigButton, ExampleTag, ScreenBody, ScreenTitle } from '../ui'

function Panel({ art, line, desc }: { art: string; line: string; desc: string }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-2 rounded-xl border-2 border-meme-foreground/60 px-2 py-3">
      <Ascii art={art} className="text-base" />
      <p className="text-xl font-black">{line}</p>
      <p className="sr-only">{desc}</p>
    </div>
  )
}

export function FamilyScreen() {
  const { state, actions } = useSenior()
  const next = FAMILY_CANDIDATES.find((c) => !state.family.some((f) => f.id === c.id))
  const full = state.family.length >= MAX_FAMILY

  return (
    <ScreenBody>
      <figure data-meme className="flex flex-col gap-2 rounded-2xl bg-meme p-3 text-center text-meme-foreground">
        <div className="flex gap-2">
          <Panel art={HAND_BALL} line="아 주라!" desc="첫째 칸: 사람이 공을 건네요" />
          <Panel art={HAND_TICKET} line="어무이 주라!" desc="둘째 칸: 사람이 표를 건네요" />
        </div>
      </figure>

      <ScreenTitle sub="2명까지 등록할 수 있어요">대신 예매할 가족이 있나요?</ScreenTitle>

      {state.family.length > 0 && (
        <section aria-labelledby="registered-family" className="flex flex-col gap-2">
          <h2 id="registered-family" className="text-xl font-bold">
            등록한 가족 ({state.family.length}/{MAX_FAMILY}명)
          </h2>
          <ul className="flex flex-col gap-2">
            {state.family.map((f) => (
              <li
                key={f.id}
                className="flex items-center justify-between gap-3 rounded-2xl border-2 border-primary bg-card px-4 py-3"
              >
                <div className="flex flex-col">
                  <span className="text-xl font-bold">
                    {f.relation} {f.name}
                  </span>
                  <span className="text-xl">{f.phone}</span>
                </div>
                <button
                  type="button"
                  onClick={() => actions.removeFamily(f.id)}
                  className="min-h-14 shrink-0 rounded-xl border-2 border-destructive px-4 text-xl font-bold text-destructive"
                >
                  지우기
                  <span className="sr-only">
                    {' '}
                    {f.relation} {f.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {next && !full && (
        <section aria-labelledby="candidate" className="flex flex-col gap-3 rounded-2xl border-2 border-primary bg-card p-4">
          <div className="flex items-center gap-2">
            <h2 id="candidate" className="text-xl font-bold">
              등록할 가족
            </h2>
            <ExampleTag />
          </div>
          <dl className="flex flex-col gap-1 text-xl">
            <div className="flex gap-3">
              <dt className="w-16 font-bold text-primary">관계</dt>
              <dd>{next.relation}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 font-bold text-primary">이름</dt>
              <dd>{next.name}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 font-bold text-primary">휴대폰</dt>
              <dd>{next.phone}</dd>
            </div>
          </dl>
          <BigButton onClick={actions.addFamily}>
            <UserPlus aria-hidden="true" />이 가족 등록하기
          </BigButton>
        </section>
      )}

      {full && (
        <p className="rounded-2xl bg-card px-4 py-3 text-xl font-bold">가족 2명을 모두 등록했어요</p>
      )}

      <BigButton tone="outline" onClick={actions.finishFamily}>
        {state.family.length > 0 ? '다 했어요' : '나중에 하기'}
      </BigButton>
    </ScreenBody>
  )
}
