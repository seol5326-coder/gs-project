'use client'

import { Check, X } from 'lucide-react'
import { IVR_LINES, PHONE_HOURS, PHONE_WEEKEND, screenName } from '@/lib/senior-data'
import { useSenior } from '../store'
import { BigButton, Maegi, ScreenBody, ScreenTitle } from '../ui'

export function PhoneScreen() {
  const { state, actions } = useSenior()
  const from = state.history.findLast((id) => id !== '9' && id !== '11') ?? '2'

  return (
    <ScreenBody>
      <figure data-meme className="flex flex-col gap-3 rounded-2xl bg-meme p-4 text-meme-foreground">
        <ul aria-label="지워진 자동 안내" className="flex flex-col gap-1">
          {IVR_LINES.map((line, i) => (
            <li key={line} className="text-xl font-bold line-through decoration-destructive decoration-4"
              style={{ paddingLeft: i * 12 }}>
              <span className="sr-only">지워짐: </span>
              {line}
            </li>
          ))}
        </ul>
        <Maegi mood="happy" item="headset" say="여보세요, 제가 도와드리겠심더" />
      </figure>

      <ScreenTitle sub="자동 안내 없이 사람이 바로 받아요">상담원과 바로 연결됩니다</ScreenTitle>

      <div className="flex flex-col gap-2 rounded-2xl border-2 border-primary bg-card p-4">
        <p className="text-xl font-bold text-primary">이렇게 말씀하세요</p>
        <p className="text-2xl font-black leading-snug">“{screenName(from)}에 있어요”</p>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-2 rounded-2xl bg-success p-4 text-success-foreground">
          <p className="flex items-center gap-2 text-xl font-bold">
            <Check aria-hidden="true" className="size-6" />
            도와드려요
          </p>
          <p className="text-xl leading-relaxed">등록, 경기 고르기, 자리 고르기</p>
        </div>
        <div className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-edge bg-card p-4">
          <p className="flex items-center gap-2 text-xl font-bold text-destructive">
            <X aria-hidden="true" className="size-6" />
            대신 못 해요
          </p>
          <p className="text-xl leading-relaxed">결제 (본인이나 등록한 가족만 할 수 있어요)</p>
        </div>
      </div>

      <div className="flex flex-col gap-1 text-xl leading-relaxed">
        <p className="font-bold">상담 시간: {PHONE_HOURS}</p>
        <p>{PHONE_WEEKEND}</p>
        <p className="font-bold">시제품이라 전화는 걸리지 않아요</p>
      </div>

      <BigButton onClick={actions.back}>보던 화면으로 돌아가기</BigButton>
    </ScreenBody>
  )
}
