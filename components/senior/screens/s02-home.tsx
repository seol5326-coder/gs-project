'use client'

import { CalendarDays, ChevronRight, Circle, CircleCheck, MapPin, Ticket, Users, type LucideIcon } from 'lucide-react'
import { SENIOR, TODAY_LABEL } from '@/lib/senior-data'
import { cn } from '@/lib/utils'
import { useSenior } from '../store'
import { BigButton, DemoBox, Maegi, ScreenBody, ScreenTitle } from '../ui'

function MenuButton({ icon: Icon, onClick, children }: { icon: LucideIcon; onClick: () => void; children: string }) {
  return (
    <BigButton tone="outline" onClick={onClick} className="justify-start gap-3 rounded-2xl px-3 text-left">
      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-accent">
        <Icon />
      </span>
      {children}
      <ChevronRight aria-hidden="true" className="ml-auto" />
    </BigButton>
  )
}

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
          <BigButton tone="cta" onClick={actions.startBooking} className="min-h-20 rounded-2xl">
            <CalendarDays aria-hidden="true" />
            표 예매하기
          </BigButton>
        )}
        <MenuButton icon={Ticket} onClick={() => actions.go('8-1')}>
          내 표 보기
        </MenuButton>
        <MenuButton icon={Users} onClick={actions.startFamilyRegister}>
          가족 등록
        </MenuButton>
        <MenuButton icon={MapPin} onClick={() => actions.go('10')}>
          매표소 안내
        </MenuButton>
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
            const Mark = active ? CircleCheck : Circle
            return (
              <button
                key={mode}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => actions.setViewMode(mode)}
                className={cn(
                  'flex min-h-14 flex-col items-center justify-center gap-1 rounded-lg border-2 px-2 py-2 text-xl font-bold text-primary',
                  active ? 'border-primary bg-accent' : 'border-edge bg-card',
                )}
              >
                <Mark aria-hidden="true" className="size-6" />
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
