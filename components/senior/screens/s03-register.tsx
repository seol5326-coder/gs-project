'use client'

import { ShieldCheck } from 'lucide-react'
import { SENIOR } from '@/lib/senior-data'
import { PressArt } from '../art'
import { PersonForm } from '../person-form'
import { useSenior } from '../store'
import { BigButton, ExampleTag, MemeCard, ScreenBody, ScreenTitle } from '../ui'

export function RegisterScreen() {
  const { state, actions } = useSenior()
  return (
    <ScreenBody>
      <MemeCard
        art={<PressArt label="손가락이 커다란 버튼을 누르는 그림" />}
        line={<span className="text-5xl">딸깍!</span>}
      />
      <div data-meme className="-mt-2 flex flex-col gap-1 rounded-2xl bg-meme px-4 py-3 text-center text-meme-foreground">
        <p className="text-2xl font-black">이게 끝이라고?</p>
        <p className="text-xl">네. 등록은 한 번만 하면 돼요</p>
      </div>

      <ScreenTitle sub="휴대폰으로 본인인증을 한 번만 하면 돼요">시니어 등록</ScreenTitle>

      <div className="flex items-center gap-2">
        <p className="text-xl font-bold">등록할 분</p>
        <ExampleTag />
      </div>
      <PersonForm
        id="senior"
        value={state.senior}
        example={SENIOR}
        onChange={actions.setSenior}
        phoneLabel="휴대폰"
        submitLabel={
          <>
            <ShieldCheck aria-hidden="true" />
            휴대폰 본인인증 하기
          </>
        }
        onSubmit={actions.completeRegistration}
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4">
        <p className="text-xl leading-relaxed">인증이 어려우면 매표소에서 신분증으로 등록하세요</p>
        <BigButton tone="outline" onClick={() => actions.go('10')}>
          매표소 안내 보기
        </BigButton>
        <p className="text-xl leading-relaxed">매표소에 가기도 어려우면 가족이 신청하세요</p>
        <BigButton tone="outline" onClick={() => actions.go('3-1')}>
          가족이 대신 신청하기
        </BigButton>
      </div>
    </ScreenBody>
  )
}
