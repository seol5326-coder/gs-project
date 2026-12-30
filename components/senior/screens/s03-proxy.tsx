'use client'

import { ShieldCheck } from 'lucide-react'
import { SENIOR } from '@/lib/senior-data'
import { PHONE_CALL } from '../ascii'
import { useSenior } from '../store'
import { BigButton, DemoBox, ExampleTag, InfoList, MemeCard, ScreenBody, ScreenTitle } from '../ui'

export function ProxyScreen() {
  const { state, actions } = useSenior()

  return (
    <ScreenBody>
      <MemeCard art={PHONE_CALL} line="어무이, 전화 받으이소">
        <span className="sr-only">상담원이 어머니에게 전화를 거는 그림</span>
      </MemeCard>

      <ScreenTitle sub="한 사람이 부모님을 2명까지 신청할 수 있어요">가족이 대신 신청</ScreenTitle>

      <div className="flex items-center gap-2">
        <p className="text-xl font-bold">등록할 부모님</p>
        <ExampleTag />
      </div>
      <InfoList
        rows={[
          { label: '이름', value: SENIOR.name },
          { label: '생년월일', value: SENIOR.birth },
          { label: '전화번호', value: SENIOR.phone },
        ]}
      />

      {state.registration === 'none' && (
        <>
          <p className="text-xl leading-relaxed">
            신청하면 상담원이 부모님께 전화해요. <strong>부모님이 동의해야 등록이 끝나요</strong>
          </p>
          <BigButton onClick={actions.applyByFamily} className="min-h-16 text-2xl">
            <ShieldCheck aria-hidden="true" />내 휴대폰으로 본인인증 하기
          </BigButton>
          <p className="text-center text-xl">시제품이라 전화는 걸리지 않아요</p>
        </>
      )}

      {state.registration === 'waiting' && (
        <>
          <div role="status" className="flex flex-col gap-2 rounded-2xl bg-notice p-4 text-notice-foreground">
            <p className="text-2xl font-black">동의를 기다리고 있어요</p>
            <p className="text-xl leading-relaxed">
              부모님이 전화로 동의하면 등록이 끝나요. 그 전에는 예매할 수 없어요
            </p>
          </div>
          <DemoBox>
            <BigButton tone="outline" onClick={actions.agreeByPhone}>
              부모님이 동의한 장면 보기
            </BigButton>
          </DemoBox>
        </>
      )}

      {state.registration === 'done' && (
        <>
          <p className="rounded-2xl bg-card px-4 py-3 text-xl font-bold">이미 시니어 등록을 마쳤어요</p>
          <BigButton onClick={actions.home}>처음으로 가기</BigButton>
        </>
      )}
    </ScreenBody>
  )
}
