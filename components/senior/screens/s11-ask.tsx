'use client'

import { useEffect, useRef, useState } from 'react'
import { Phone } from 'lucide-react'
import {
  ASK_MAX_LENGTH,
  ASK_UNAVAILABLE,
  ASK_UNKNOWN,
  FAQS,
  PHONE_NEXT,
} from '@/lib/senior-data'
import { useSenior } from '../store'
import { BigButton, Maegi, ScreenBody, ScreenTitle } from '../ui'

type Answer = { q: string; a: string; face?: string; needPhone?: boolean }

async function askAi(q: string, signal: AbortSignal): Promise<Answer> {
  const failed = { q, a: ASK_UNAVAILABLE, needPhone: true }
  try {
    const res = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: q }),
      signal,
    })
    if (!res.ok) return failed
    const data = (await res.json()) as { kind: string; answer?: string }
    if (data.kind === 'answer' && data.answer) return { q, a: data.answer }
    if (data.kind === 'unknown') return { q, a: ASK_UNKNOWN, face: '(@_@)', needPhone: true }
    return failed
  } catch {
    return failed
  }
}

export function AskScreen() {
  const { state, actions } = useSenior()
  const [answer, setAnswer] = useState<Answer | null>(null)
  const [draft, setDraft] = useState('')
  const [waiting, setWaiting] = useState(false)
  const request = useRef<AbortController | null>(null)
  const answerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => {
    if (answer || waiting) answerRef.current?.scrollIntoView({ block: 'nearest' })
  }, [answer, waiting])

  // 휴대폰 자판이 올라와 화면이 줄어들면 입력칸이 가려지지 않게 옮긴다.
  useEffect(() => {
    const viewport = window.visualViewport
    const keepVisible = () => {
      if (document.activeElement === inputRef.current) {
        inputRef.current?.scrollIntoView({ block: 'center' })
      }
    }
    viewport?.addEventListener('resize', keepVisible)
    return () => viewport?.removeEventListener('resize', keepVisible)
  }, [])

  const showFixed = (faq: Answer) => {
    request.current?.abort()
    setWaiting(false)
    setAnswer(faq)
  }

  const submit = async () => {
    const q = draft.trim()
    if (!q || waiting) return
    const controller = new AbortController()
    request.current = controller
    setDraft('')
    setAnswer(null)
    setWaiting(true)
    const result = await askAi(q, controller.signal)
    if (controller.signal.aborted) return
    setWaiting(false)
    setAnswer(result)
  }

  return (
    <ScreenBody>
      <div data-meme className="rounded-2xl bg-meme p-4">
        <Maegi mood="happy" item="letter" say="예매가 궁금하면 편하게 물어보이소" />
      </div>

      <ScreenTitle sub="궁금한 것을 누르거나 직접 써 주세요">글자로 문의하기</ScreenTitle>

      <section aria-labelledby="faq-title" className="flex flex-col gap-2">
        <h2 id="faq-title" className="text-xl font-bold">
          자주 묻는 질문
        </h2>
        {FAQS.map((f) => (
          <BigButton key={f.q} tone="outline" onClick={() => showFixed(f)} className="justify-start text-left">
            {f.q}
          </BigButton>
        ))}
      </section>

      <div ref={answerRef} aria-live="polite" className="empty:hidden">
        {waiting && (
          <p className="rounded-2xl border-2 border-primary bg-card p-4 text-xl font-bold">
            답을 쓰고 있어요
          </p>
        )}
        {answer && (
          <div className="flex flex-col gap-3 rounded-2xl border-2 border-primary bg-card p-4">
            <p className="text-xl">물어본 내용: {answer.q}</p>
            <p className="text-xl font-bold leading-relaxed text-primary">
              {answer.face && <span aria-hidden="true">{answer.face} </span>}
              {answer.a}
            </p>
            {answer.needPhone && !state.phoneOpen && (
              <p className="text-xl leading-relaxed">지금은 상담 시간이 아니에요. {PHONE_NEXT}</p>
            )}
            {answer.needPhone && (
              <BigButton tone="help" onClick={actions.openPhone}>
                <Phone aria-hidden="true" />
                전화 도움
              </BigButton>
            )}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        className="flex flex-col gap-3"
      >
        <label htmlFor="ask-input" className="text-xl font-bold">
          직접 물어보기
        </label>
        <p id="ask-note" className="rounded-2xl bg-notice p-3 text-xl leading-relaxed text-notice-foreground">
          AI가 답해요. 틀릴 수 있어요. 이름이나 전화번호는 쓰지 마세요
        </p>
        <input
          ref={inputRef}
          id="ask-input"
          value={draft}
          maxLength={ASK_MAX_LENGTH}
          autoComplete="off"
          aria-describedby="ask-note"
          onChange={(e) => setDraft(e.target.value)}
          placeholder="여기에 써 주세요"
          className="min-h-14 w-full rounded-lg border-2 border-primary bg-card px-4 text-xl placeholder:text-muted-foreground"
        />
        <BigButton type="submit" disabled={waiting || !draft.trim()}>
          물어보기
        </BigButton>
      </form>

      <BigButton tone="outline" onClick={actions.back}>
        보던 화면으로 돌아가기
      </BigButton>
    </ScreenBody>
  )
}
