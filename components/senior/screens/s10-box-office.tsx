'use client'

import { ID_CARD } from '../ascii'
import { useSenior } from '../store'
import { BigButton, DemoBox, MemeCard, ScreenBody, ScreenTitle } from '../ui'

export function BoxOfficeScreen() {
  const { state, actions } = useSenior()
  return (
    <ScreenBody>
      <MemeCard art={ID_CARD} line="신분증만 챙기면 준비 끝!">
        <span className="sr-only">커다란 신분증 그림</span>
      </MemeCard>

      <ScreenTitle sub="사직야구장 매표소">매표소 안내</ScreenTitle>

      <section aria-labelledby="bo-register" className="flex flex-col gap-2 rounded-2xl border-2 border-primary bg-card p-4">
        <h2 id="bo-register" className="text-2xl font-black text-primary">
          매표소에서 등록하기
        </h2>
        <ul className="flex flex-col gap-1 text-xl leading-relaxed">
          <li>· 65세 이상은 신분증을 가져오세요</li>
          <li>· 등록은 한 번만 하면 돼요</li>
        </ul>
      </section>

      <section aria-labelledby="bo-day" className="flex flex-col gap-2 rounded-2xl border-2 border-primary bg-card p-4">
        <h2 id="bo-day" className="text-2xl font-black text-primary">
          경기 당일 표 사기
        </h2>
        <p className="text-xl leading-relaxed">
          앱에서 남은 자리와 당일에 취소된 자리를 65세 이상 시니어에게 팔아요
        </p>
        <p className="rounded-xl bg-accent px-3 py-2 text-xl font-bold text-accent-foreground">
          남은 자리가 없을 수도 있어요
        </p>
      </section>

      <BigButton onClick={actions.home}>시니어 예매로 돌아가기</BigButton>

      {state.registration !== 'done' && (
        <DemoBox>
          <BigButton tone="outline" onClick={actions.demoRegister}>
            매표소에서 등록을 마친 상태로 보기
          </BigButton>
        </DemoBox>
      )}
    </ScreenBody>
  )
}
