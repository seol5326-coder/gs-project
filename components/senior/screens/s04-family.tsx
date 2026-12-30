'use client'

import { UserPlus } from 'lucide-react'
import { MAX_FAMILY, RELATIONS } from '@/lib/senior-data'
import { cn } from '@/lib/utils'
import { GiveArt } from '../art'
import { PersonForm } from '../person-form'
import { nextFamily, useSenior } from '../store'
import { BigButton, ExampleTag, ScreenBody, ScreenTitle } from '../ui'

function Panel({ item, line, desc }: { item: 'ball' | 'ticket'; line: string; desc: string }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-2 rounded-xl bg-card px-2 py-3">
      <GiveArt item={item} className="w-full max-w-40" />
      <p className="text-xl font-black">{line}</p>
      <p className="sr-only">{desc}</p>
    </div>
  )
}

export function FamilyScreen() {
  const { state, actions } = useSenior()
  const next = nextFamily(state.family)
  const draft = state.familyDraft ?? next
  const full = state.family.length >= MAX_FAMILY

  return (
    <ScreenBody>
      <figure data-meme className="flex flex-col gap-2 rounded-2xl bg-meme p-3 text-center text-meme-foreground">
        <div className="flex gap-2">
          <Panel item="ball" line="아 주라!" desc="첫째 칸: 사람이 공을 건네요" />
          <Panel item="ticket" line="어무이 주라!" desc="둘째 칸: 사람이 표를 건네요" />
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
                <div className="flex min-w-0 flex-col [overflow-wrap:anywhere]">
                  <span className="text-xl font-bold">
                    {f.relation} {f.name}
                  </span>
                  <span className="text-xl">{f.phone}</span>
                </div>
                <button
                  type="button"
                  onClick={() => actions.removeFamily(f.id)}
                  className="min-h-14 shrink-0 rounded-lg border-2 border-destructive px-4 text-xl font-bold text-destructive"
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

      {next && draft && (
        <section aria-labelledby="candidate" className="flex flex-col gap-3 rounded-2xl border-2 border-primary bg-card p-4">
          <div className="flex items-center gap-2">
            <h2 id="candidate" className="text-xl font-bold">
              등록할 가족
            </h2>
            <ExampleTag />
          </div>
          <fieldset>
            <legend className="mb-2 text-xl font-bold">관계</legend>
            <div className="grid grid-cols-2 gap-2">
              {RELATIONS.map((relation) => {
                const active = draft.relation === relation
                return (
                  <label
                    key={relation}
                    className={cn(
                      'flex min-h-14 cursor-pointer items-center gap-2 rounded-lg border-2 px-3 py-2 text-xl font-bold text-primary',
                      active ? 'border-primary bg-accent' : 'border-edge bg-card',
                    )}
                  >
                    <input
                      type="radio"
                      name="relation"
                      value={relation}
                      checked={active}
                      onChange={() => actions.setFamilyDraft({ relation })}
                      className="size-6 shrink-0 accent-primary"
                    />
                    {relation}
                  </label>
                )
              })}
            </div>
          </fieldset>
          <PersonForm
            key={next.id}
            id="family"
            value={draft}
            example={next}
            onChange={actions.setFamilyDraft}
            phoneLabel="휴대폰"
            submitLabel={
              <>
                <UserPlus aria-hidden="true" />이 가족 등록하기
              </>
            }
            onSubmit={actions.addFamily}
          />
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
