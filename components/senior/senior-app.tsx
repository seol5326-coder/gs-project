'use client'

import { useEffect, useRef, useState } from 'react'
import type { ScreenId } from '@/lib/senior-data'
import { OverlayLayer } from './overlays'
import { HelpBar, Progress, Shortcuts, TopNav } from './shell'
import { SeniorProvider, useSenior } from './store'
import { LotteAppScreen } from './screens/s01-lotte-app'
import { HomeScreen } from './screens/s02-home'
import { RegisterScreen } from './screens/s03-register'
import { ProxyScreen } from './screens/s03-proxy'
import { FamilyScreen } from './screens/s04-family'
import { GamesScreen } from './screens/s05-games'
import { CountScreen } from './screens/s06-count'
import { ZoneScreen } from './screens/s06-zone'
import { SeatsScreen } from './screens/s06-seats'
import { ConfirmScreen } from './screens/s07-confirm'
import { DoneScreen } from './screens/s08-done'
import { MyTicketsScreen } from './screens/s08-my-tickets'
import { TicketScreen } from './screens/s08-ticket'
import { PhoneScreen } from './screens/s09-phone'
import { BoxOfficeScreen } from './screens/s10-box-office'
import { AskScreen } from './screens/s11-ask'

const SCREEN_COMPONENTS: Record<ScreenId, () => React.ReactNode> = {
  '1': LotteAppScreen,
  '2': HomeScreen,
  '3': RegisterScreen,
  '3-1': ProxyScreen,
  '4': FamilyScreen,
  '5': GamesScreen,
  '6-1': CountScreen,
  '6-2': ZoneScreen,
  '6-3': SeatsScreen,
  '7': ConfirmScreen,
  '8': DoneScreen,
  '8-1': MyTicketsScreen,
  '8-2': TicketScreen,
  '9': PhoneScreen,
  '10': BoxOfficeScreen,
  '11': AskScreen,
}

const HELP_SCREENS: ScreenId[] = [
  '2',
  '3',
  '3-1',
  '4',
  '5',
  '6-1',
  '6-2',
  '6-3',
  '7',
  '8',
  '8-1',
  '8-2',
]

function Phone() {
  const { state } = useSenior()
  const scrollRef = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  const lastPressed = useRef<HTMLElement | null>(null)
  const blocked = state.overlay !== null
  const [memeHidden, setMemeHidden] = useState(false)

  // 시니어 확인용: 주소에 ?meme=off를 붙이면 짤과 밈 문장을 가린다. 새로고침해도 주소에 남는다.
  useEffect(() => {
    setMemeHidden(new URLSearchParams(window.location.search).get('meme') === 'off')
  }, [])

  // 알림창이 닫히면 누르던 버튼으로 돌아간다. 화면이 바뀌었으면 아래에서 새 화면의 제목으로 간다.
  useEffect(() => {
    if (blocked) return
    if (lastPressed.current?.isConnected) lastPressed.current.focus({ preventScroll: true })
  }, [blocked])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = 0
    if (first.current) {
      first.current = false
      return
    }
    el.querySelector<HTMLElement>('[data-screen-title]')?.focus({ preventScroll: true })
  }, [state.screen])

  const rememberPressed = (e: React.SyntheticEvent) => {
    lastPressed.current = (e.target as HTMLElement).closest<HTMLElement>('button, input')
  }

  const Screen = SCREEN_COMPONENTS[state.screen]
  const showNav = state.screen !== '1'
  const showHelp = HELP_SCREENS.includes(state.screen)

  return (
    <div
      data-meme-hidden={memeHidden || undefined}
      className="relative flex h-dvh w-full flex-col overflow-hidden bg-background lg:h-[860px] lg:max-h-[calc(100dvh-3rem)] lg:max-w-[430px] lg:rounded-[40px] lg:border-8 lg:border-foreground"
    >
      {/* 알림창이 떠 있는 동안 키보드와 화면 낭독기가 뒤쪽 버튼으로 가지 못하게 한다. */}
      <div
        inert={blocked}
        onClickCapture={rememberPressed}
        onFocusCapture={rememberPressed}
        className="flex min-h-0 flex-1 flex-col"
      >
        {showNav && <TopNav />}
        <main ref={scrollRef} className="flex-1 overflow-x-hidden overflow-y-auto">
          <Progress screen={state.screen} />
          <Screen key={state.screen} />
        </main>
        {showHelp && <HelpBar />}
      </div>
      <OverlayLayer key={state.overlay?.kind} />
    </div>
  )
}

export function SeniorApp() {
  const [showList, setShowList] = useState(false)

  // 검토용: 넓은 화면에서 주소에 ?list=on을 붙일 때만 화면 바로가기를 보여준다.
  useEffect(() => {
    setShowList(new URLSearchParams(window.location.search).get('list') === 'on')
  }, [])

  return (
    <SeniorProvider>
      <div className="flex min-h-dvh items-center justify-center gap-10 lg:bg-primary lg:p-6">
        {showList && <Shortcuts />}
        <Phone />
      </div>
    </SeniorProvider>
  )
}
