'use client'

import { useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { GUESTBOOK_MAX_LENGTH, type GuestbookEntry } from '@/lib/guestbook'
import { BigButton, ScreenBody, ScreenTitle } from './senior/ui'

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })

export function Guestbook() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([])
  const [list, setList] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [notice, setNotice] = useState('')

  const load = async () => {
    setList('loading')
    try {
      const res = await fetch('/api/guestbook')
      if (!res.ok) throw new Error()
      setEntries(((await res.json()) as { entries: GuestbookEntry[] }).entries)
      setList('ready')
    } catch {
      setList('failed')
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const submit = async () => {
    const message = draft.trim()
    if (!message || sending) return
    setSending(true)
    setNotice('')
    try {
      const res = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      if (res.status === 429) {
        setNotice('글을 너무 자주 남겼어요. 잠시 뒤에 다시 눌러 주세요.')
        return
      }
      if (!res.ok) throw new Error()
      setDraft('')
      setNotice('글을 남겼어요. 고맙습니다.')
      await load()
    } catch {
      setNotice('글을 남기지 못했어요. 잠시 뒤에 다시 눌러 주세요.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-[430px] bg-background">
      <header className="flex flex-wrap items-center justify-between gap-2 bg-primary px-3 py-2 text-primary-foreground">
        <Link
          href="/"
          className="flex min-h-14 items-center gap-2 rounded-lg px-1 text-xl font-bold hover:bg-primary-foreground/10"
        >
          <ArrowLeft aria-hidden="true" className="size-6" />
          첫 화면으로
        </Link>
        <span className="rounded-full border border-primary-foreground/70 px-2.5 text-[1.25rem] font-bold">시제품</span>
      </header>

      <main>
        <ScreenBody>
          <ScreenTitle sub="이름 없이 누구나 글을 남길 수 있어요">방명록</ScreenTitle>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              void submit()
            }}
            className="flex flex-col gap-3"
          >
            <label htmlFor="guestbook-input" className="text-xl font-bold">
              남길 말
            </label>
            <p id="guestbook-note" className="rounded-2xl bg-notice p-3 text-xl leading-relaxed text-notice-foreground">
              모두에게 보이는 글이에요. 이름이나 전화번호는 쓰지 마세요
            </p>
            <textarea
              id="guestbook-input"
              value={draft}
              rows={3}
              maxLength={GUESTBOOK_MAX_LENGTH}
              aria-describedby="guestbook-note"
              onChange={(e) => setDraft(e.target.value)}
              placeholder="여기에 써 주세요"
              className="w-full rounded-lg border-2 border-primary bg-card px-4 py-3 text-xl placeholder:text-muted-foreground"
            />
            <p className="text-right text-xl text-muted-foreground tabular-nums">
              {draft.length} / {GUESTBOOK_MAX_LENGTH}자
            </p>
            <BigButton type="submit" disabled={sending || !draft.trim()}>
              {sending ? '남기고 있어요' : '글 남기기'}
            </BigButton>
            <p role="status" className="text-xl font-bold empty:hidden">
              {notice}
            </p>
          </form>

          <section aria-labelledby="guestbook-list" className="flex flex-col gap-3">
            <h2 id="guestbook-list" className="text-xl font-bold">
              남겨진 글
            </h2>
            {list === 'loading' && entries.length === 0 && <p className="text-xl">글을 불러오고 있어요</p>}
            {list === 'failed' && (
              <>
                <p className="text-xl">글을 불러오지 못했어요.</p>
                <BigButton tone="outline" onClick={() => void load()}>
                  다시 불러오기
                </BigButton>
              </>
            )}
            {list === 'ready' && entries.length === 0 && (
              <p className="text-xl">아직 글이 없어요. 첫 글을 남겨 주세요.</p>
            )}
            {entries.length > 0 && (
              <ul className="flex flex-col gap-3">
                {entries.map((entry) => (
                  <li key={entry.id} className="rounded-2xl border border-line bg-card p-4">
                    <p className="text-xl leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">{entry.message}</p>
                    <p className="mt-1 text-[1.25rem] text-muted-foreground">{formatTime(entry.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </ScreenBody>
      </main>
    </div>
  )
}
