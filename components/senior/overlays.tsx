'use client'

import { MAX_FAMILY, PHONE_HOURS, PHONE_WEEKEND, getGame } from '@/lib/senior-data'
import {
  BagArt,
  FamilyAddedArt,
  FoundTicketArt,
  GoodbyeTicketArt,
  MaegiArt,
  SeatFullArt,
  SeatTakenArt,
  SoldOutArt,
} from './art'
import { useSenior } from './store'
import { BigButton } from './ui'
import { cn } from '@/lib/utils'

/** 알림창은 한 번에 하나만 뜬다. 열리면 낭독기가 이 글을 함께 읽는다. */
const NOTICE_TEXT_ID = 'notice-text'

function Backdrop({
  children,
  label,
  live,
}: {
  children: React.ReactNode
  label: string
  live?: boolean
}) {
  return (
    <div
      role={live ? 'status' : 'dialog'}
      aria-modal={live ? undefined : true}
      aria-label={label}
      aria-describedby={live ? undefined : NOTICE_TEXT_ID}
      aria-live={live ? 'assertive' : undefined}
      className="absolute inset-0 z-50 flex overflow-y-auto bg-foreground/70 p-4"
    >
      <div className="m-auto w-full">{children}</div>
    </div>
  )
}

/** 알림창 그림. 제목과 같은 뜻이라 설명을 넣지 않아 낭독기가 지나간다. */
const NOTICE_ART = 'mx-auto mb-2 h-[130px] w-full'

function NoticeCard({
  art,
  meme,
  plain,
  children,
  tone = 'default',
  titleIsPlain = false,
}: {
  art?: React.ReactNode
  meme: string
  plain?: React.ReactNode
  children?: React.ReactNode
  tone?: 'default' | 'danger'
  /** 제목이 밈이 아니라 꼭 읽어야 하는 안내라서, 짤을 가려도 남긴다. */
  titleIsPlain?: boolean
}) {
  return (
    <div className="flex w-full flex-col gap-4 overflow-hidden rounded-3xl border-2 border-primary bg-card">
      <p
        data-meme={titleIsPlain ? undefined : true}
        className={cn(
          'px-5 py-6 text-center text-2xl font-black leading-snug text-balance',
          tone === 'danger' ? 'bg-error text-error-foreground' : 'bg-meme text-meme-foreground',
        )}
      >
        {art}
        {meme}
      </p>
      <div id={NOTICE_TEXT_ID} className="px-5 text-center text-xl font-bold leading-relaxed text-pretty">
        {plain}
      </div>
      {children && <div className="flex flex-col gap-3 px-5 pb-5">{children}</div>}
      {!children && <div className="pb-2" />}
    </div>
  )
}

function QueueNotice() {
  return (
    <div className="flex w-full flex-col items-center gap-4 rounded-3xl border-2 border-primary bg-card px-5 py-8 text-center">
      <p data-meme className="text-xl font-bold">앞에 기다리는 사람</p>
      <p data-meme className="flex flex-col items-center gap-1">
        <span className="queue-strike text-4xl font-black text-foreground" aria-hidden="true">
          58,291명
        </span>
        <span className="queue-zero rounded-xl bg-accent px-4 text-6xl font-black text-accent-foreground">
          0명
        </span>
        <span className="sr-only">58,291명이 아니라 0명이에요</span>
      </p>
      <p className="text-xl font-bold text-primary">시니어 예매로 바로 들어갑니다</p>
    </div>
  )
}

function BagNotice() {
  return (
    <div className="flex w-full flex-col items-center gap-4 rounded-3xl border-2 border-primary bg-meme px-5 py-8 text-center text-meme-foreground">
      <div data-meme className="w-full">
        <BagArt className="max-h-[180px] w-full" />
      </div>
      <p data-meme className="text-2xl font-black">봉다리에 바람 넣는 중</p>
      <p className="text-xl">결제하고 있어요. 잠시만 기다려 주세요</p>
    </div>
  )
}

export function OverlayLayer() {
  const { state, actions } = useSenior()
  const overlay = state.overlay
  if (!overlay) return null

  switch (overlay.kind) {
    case 'queue':
      return (
        <Backdrop label="대기 안내" live>
          <QueueNotice />
        </Backdrop>
      )
    case 'familyMode':
      return (
        <Backdrop label="가족으로 보기" live>
          <NoticeCard
            art={<MaegiArt mood="cheer" className={NOTICE_ART} />}
            meme="효도하러 왔나! 표는 니가 끊어라."
            plain={`지금 ${state.senior.name} 님 대신 예매하고 있어요`}
          />
        </Backdrop>
      )
    case 'registered':
      return (
        <Backdrop label="등록 안내">
          <NoticeCard
            art={<MaegiArt mood="happy" className={NOTICE_ART} />}
            meme="등록 끝났심더. 진짜로."
            plain="시니어 등록을 마쳤어요"
          >
            <BigButton autoFocus onClick={actions.finishRegistration}>
              다음
            </BigButton>
          </NoticeCard>
        </Backdrop>
      )
    case 'proxyAgreed':
      return (
        <Backdrop label="동의 완료 안내">
          <NoticeCard
            titleIsPlain
            meme="부모님이 동의했어요"
            plain={`${state.senior.name} 님의 시니어 등록을 마쳤어요`}
          >
            <BigButton autoFocus onClick={actions.finishProxy}>
              경기 고르러 가기
            </BigButton>
          </NoticeCard>
        </Backdrop>
      )
    case 'paying':
      return (
        <Backdrop label="결제 중" live>
          <BagNotice />
        </Backdrop>
      )
    case 'familyAdded':
      return (
        <Backdrop label="가족 등록 안내">
          <NoticeCard
            art={<FamilyAddedArt className={NOTICE_ART} />}
            meme="효도 가능 인원 +1"
            plain={`${overlay.member.relation} ${overlay.member.name} 님을 등록했어요`}
          >
            {state.family.length < MAX_FAMILY && (
              <BigButton tone="outline" onClick={actions.closeOverlay}>
                한 명 더 등록
              </BigButton>
            )}
            <BigButton autoFocus onClick={actions.finishFamily}>
              다 했어요
            </BigButton>
          </NoticeCard>
        </Backdrop>
      )
    case 'soldOut':
      return (
        <Backdrop label="매진 안내">
          <NoticeCard
            art={<SoldOutArt className={NOTICE_ART} />}
            meme="포도밭이 텅 비었습니더"
            plain="앱 표가 모두 팔렸어요. 경기 전날까지 취소된 자리는 앱에 다시 나와요. 경기 당일에 남은 자리는 매표소에서 팔아요"
          >
            <BigButton autoFocus onClick={actions.closeOverlay}>
              다른 경기 보기
            </BigButton>
          </NoticeCard>
        </Backdrop>
      )
    case 'seatTaken':
      return (
        <Backdrop label="팔린 자리 안내">
          <NoticeCard
            art={<SeatTakenArt className={NOTICE_ART} />}
            meme="이미 임자 있는 포도입니더"
            plain="팔린 자리예요. 다른 자리를 골라 주세요"
          >
            <BigButton autoFocus onClick={actions.closeOverlay}>
              다른 자리 보기
            </BigButton>
          </NoticeCard>
        </Backdrop>
      )
    case 'seatFull':
      return (
        <Backdrop label="자리를 모두 골랐다는 안내">
          <NoticeCard
            art={<SeatFullArt className={NOTICE_ART} />}
            meme="욕심내면 포도 터집니더"
            plain={`${state.count === 2 ? '두 자리를 모두 골랐어요' : '자리를 이미 골랐어요'}. 바꾸려면 고른 자리를 다시 누르세요`}
          >
            <BigButton autoFocus onClick={actions.closeOverlay}>
              확인
            </BigButton>
          </NoticeCard>
        </Backdrop>
      )
    case 'phoneClosed':
      return (
        <Backdrop label="전화 상담 시간 안내">
          <NoticeCard
            titleIsPlain
            meme="지금은 전화 상담 시간이 아니에요"
            plain={
              <>
                <p>{PHONE_HOURS}예요</p>
                <p>{PHONE_WEEKEND}</p>
              </>
            }
          >
            <BigButton autoFocus onClick={() => actions.go('11')}>
              글자로 문의하기
            </BigButton>
            <BigButton tone="outline" onClick={actions.closeOverlay}>
              닫기
            </BigButton>
          </NoticeCard>
        </Backdrop>
      )
    case 'resetConfirm':
      return (
        <Backdrop label="처음 상태로 되돌리기 확인">
          <NoticeCard
            tone="danger"
            art={<MaegiArt mood="sad" className={NOTICE_ART} />}
            meme="되돌리면 싹 다 없어집니더"
            plain="등록과 예매 내역을 모두 지울까요?"
          >
            <BigButton tone="danger" onClick={actions.reset}>
              되돌리기
            </BigButton>
            <BigButton autoFocus onClick={actions.closeOverlay}>
              그대로 두기
            </BigButton>
          </NoticeCard>
        </Backdrop>
      )
    case 'cancelConfirm': {
      const ticket = state.tickets.find((t) => t.id === state.currentTicketId)
      const game = getGame(ticket?.gameId ?? null)
      return (
        <Backdrop label="예매 취소 확인">
          <NoticeCard
            tone="danger"
            art={<GoodbyeTicketArt className={NOTICE_ART} />}
            meme="이 표, 진짜 보내 줄 낍니꺼?"
            plain={
              <>
                <p>{game?.shortDate} 예매를 취소할까요?</p>
                {ticket?.count === 2 && <p>2장을 함께 취소해요</p>}
                <p className="font-medium">취소 마감과 수수료는 구단 규정에 따라요</p>
              </>
            }
          >
            <BigButton tone="danger" onClick={actions.confirmCancel}>
              예매 취소하기
            </BigButton>
            <BigButton autoFocus onClick={actions.closeOverlay}>
              그대로 두기
            </BigButton>
          </NoticeCard>
        </Backdrop>
      )
    }
    case 'cancelled':
      return (
        <Backdrop label="취소 완료">
          <NoticeCard
            art={<FoundTicketArt className={NOTICE_ART} />}
            meme="누군가의 취켓팅이 성공합니다"
            plain="예매를 취소했어요"
          >
            <BigButton autoFocus onClick={actions.home}>
              처음으로 가기
            </BigButton>
          </NoticeCard>
        </Backdrop>
      )
  }
}
