'use client'

import { MapPin, Ticket, Users, CalendarDays } from 'lucide-react'
import { SENIOR, TODAY_LABEL } from '@/lib/senior-data'
import { cn } from '@/lib/utils'
import { useSenior } from '../store'
import { BigButton, DemoBox, Maegi, ScreenBody, ScreenTitle } from '../ui'

export function HomeScreen() {
  const { state, actions } = useSenior()
  const familyMode = state.viewMode === 'family'
  const hasFamily = state.family.length > 0

  return (
    <ScreenBody>
      <div data-meme className="rounded-2xl bg-meme p-4">
        <Maegi
          mood={familyMode ? 'cheer' : 'default'}
          say={familyMode ? '효도하러 왔나! 표는 니가 끊어라.' : '오셨능교! 자리 봐 놨심더. 앉기만 하이소.'}
        />
      </div>

      <ScreenTitle sub={`오늘은 ${TODAY_LABEL}이에요 (예시)`}>
        {familyMode ? '가족 대신 예매' : '시니어 예매'}
      </ScreenTitle>

      {familyMode && !hasFamily && state.registration === 'waiting' && (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-primary bg-card p-4">
          <p className="text-2xl font-black">동의를 기다리고 있어요</p>
          <p className="text-xl leading-relaxed">
            {SENIOR.name} 님이 전화로 동의하면 등록이 끝나요. 그 전에는 예매할 수 없어요
          </p>
          <BigButton onClick={() => actions.go('3-1')}>신청한 내용 보기</BigButton>
        </div>
      )}

      {familyMode && !hasFamily && state.registration !== 'waiting' && (
        <div className="flex flex-col gap-3 rounded-2xl border-2 border-primary bg-card p-4">
          <p className="text-xl font-bold leading-relaxed">
            등록한 가족이 없어요. 대신 예매하려면 먼저 가족을 등록해 주세요
          </p>
          <BigButton onClick={actions.startFamilyRegister}>가족 등록하러 가기</BigButton>
          {state.registration !== 'done' && (
            <BigButton tone="outline" onClick={() => actions.go('3-1')}>
              가족이 대신 신청하기
            </BigButton>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3">
        {(!familyMode || hasFamily) && (
          <BigButton onClick={actions.startBooking} className="min-h-20 text-2xl">
            <CalendarDays aria-hidden="true" />
            표 예매하기
          </BigButton>
        )}
        <BigButton tone="outline" onClick={() => actions.go('8-1')}>
          <Ticket aria-hidden="true" />
          내 표 보기
        </BigButton>
        <BigButton tone="outline" onClick={actions.startFamilyRegister}>
          <Users aria-hidden="true" />
          가족 등록
        </BigButton>
        <BigButton tone="outline" onClick={() => actions.go('10')}>
          <MapPin aria-hidden="true" />
          매표소 안내
        </BigButton>
      </div>

      <DemoBox>
        <div role="radiogroup" aria-label="누가 보고 있나요" className="grid grid-cols-2 gap-2">
          {(
            [
              ['senior', '시니어로 보기'],
              ['family', '가족으로 보기'],
            ] as const
          ).map(([mode, label]) => {
            const active = state.viewMode === mode
            return (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => actions.setViewMode(mode)}
                className={cn(
                  'min-h-14 rounded-xl border-2 border-primary px-2 text-xl font-bold',
                  active ? 'bg-primary text-primary-foreground' : 'bg-card text-primary',
                )}
              >
                {active ? '● ' : '○ '}
                {label}
              </button>
            )
          })}
        </div>
        <BigButton tone="outline" onClick={() => actions.setPhoneOpen(!state.phoneOpen)}>
          {state.phoneOpen ? '전화 상담 시간이 아닐 때로 바꾸기' : '전화 상담 시간으로 바꾸기'}
        </BigButton>
      </DemoBox>
    </ScreenBody>
  )
}
