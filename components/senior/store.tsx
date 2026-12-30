'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import {
  FAMILY_CANDIDATES,
  MAX_FAMILY,
  OPEN_GAME_ID,
  SENIOR,
  availableSeats,
  formatPhone,
  getGame,
  getZone,
  isPhone,
  totalFor,
  type FamilyMember,
  type Person,
  type ScreenId,
  type ZoneId,
} from '@/lib/senior-data'

export type Ticket = {
  id: string
  gameId: string
  zone: ZoneId
  seats: string[]
  count: 1 | 2
  recipientId: string
  total: number
  received: boolean
}

export type Overlay =
  | { kind: 'queue' }
  | { kind: 'familyMode' }
  | { kind: 'paying' }
  | { kind: 'registered' }
  | { kind: 'proxyAgreed' }
  | { kind: 'familyAdded'; member: FamilyMember }
  | { kind: 'soldOut' }
  | { kind: 'seatTaken' }
  | { kind: 'seatFull' }
  | { kind: 'phoneClosed' }
  | { kind: 'cancelConfirm' }
  | { kind: 'cancelled' }
  | { kind: 'resetConfirm' }

/** waiting: 가족이 대신 신청했고 시니어의 전화 동의를 기다리는 상태 */
export type Registration = 'none' | 'waiting' | 'done'

/** 브라우저에 저장하는 내용. 새로고침해도 남는다. */
type SavedState = {
  registration: Registration
  /** 등록 화면에서 고칠 수 있다. 처음에는 예시 값이다. */
  senior: Person
  family: FamilyMember[]
  viewMode: 'senior' | 'family'
  tickets: Ticket[]
  ticketSerial: number
  /** 시연용: 경기 시작 24시간 안쪽 */
  within24h: boolean
  /** 시연용: 전화 상담 시간 안쪽 */
  phoneOpen: boolean
}

export type AppState = SavedState & {
  screen: ScreenId
  history: ScreenId[]
  afterFamily: ScreenId
  /** 등록할 가족의 칸에 쓰고 있는 내용. null이면 예시 값을 보여준다. */
  familyDraft: FamilyMember | null
  gameId: string | null
  count: 1 | 2 | null
  zone: ZoneId | null
  seats: string[]
  recipientId: string
  currentTicketId: string | null
  overlay: Overlay | null
}

const INITIAL: AppState = {
  screen: '1',
  history: [],
  registration: 'none',
  senior: { name: SENIOR.name, phone: SENIOR.phone },
  family: [],
  viewMode: 'senior',
  afterFamily: '5',
  familyDraft: null,
  gameId: null,
  count: null,
  zone: null,
  seats: [],
  recipientId: 'self',
  tickets: [],
  currentTicketId: null,
  overlay: null,
  ticketSerial: 1,
  within24h: false,
  phoneOpen: true,
}

const AUTO_NOTICE_MS = 1100
const STORAGE_KEY = 'senior-booking-v1'
const EMPTY_BOOKING = { gameId: null, count: null, zone: null, seats: [], recipientId: 'self' }

/** 저장 형식이 바뀌었거나 망가진 표는 화면을 멈추게 하므로 버린다. */
function isReadableTicket(t: Ticket | null) {
  return (
    !!t &&
    !!getGame(t.gameId) &&
    !!getZone(t.zone) &&
    Array.isArray(t.seats) &&
    t.seats.length > 0 &&
    t.seats.every((seat) => typeof seat === 'string') &&
    typeof t.total === 'number'
  )
}

/** 비워 두었거나 쓰다 만 값은 예시로 되돌린다. 매표소 등록처럼 입력을 확인하지 않는 길도 있다. */
function cleanPerson(person: Partial<Person> | null | undefined, example: Person): Person {
  const name = typeof person?.name === 'string' ? person.name.trim() : ''
  const phone = typeof person?.phone === 'string' ? person.phone : ''
  return { name: name || example.name, phone: isPhone(phone) ? formatPhone(phone) : example.phone }
}

/** 다음에 등록할 가족. 고치기 전의 예시 값이다. 2명이 찼으면 없다. */
export function nextFamily(family: FamilyMember[]) {
  if (family.length >= MAX_FAMILY) return undefined
  return FAMILY_CANDIDATES.find((c) => !family.some((f) => f.id === c.id))
}

function readSaved(): Partial<SavedState> {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as SavedState | null
    if (!saved || !Array.isArray(saved.family) || !Array.isArray(saved.tickets)) return {}
    return { ...saved, senior: cleanPerson(saved.senior, SENIOR), tickets: saved.tickets.filter(isReadableTicket) }
  } catch {
    return {}
  }
}

function writeSaved(saved: SavedState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved))
  } catch {
    // 저장할 수 없는 브라우저에서도 화면을 닫기 전까지는 예매를 끝낼 수 있다.
  }
}

function goTo(s: AppState, to: ScreenId): AppState {
  if (s.screen === to) return s
  return { ...s, screen: to, history: [...s.history, s.screen] }
}

/** 가족으로 보고 있지만 등록된 가족이 없는 상태. 본인이나 등록된 가족만 결제하므로 예매로 보내지 않는다. */
function isUnregisteredFamily(s: AppState) {
  return s.viewMode === 'family' && s.family.length === 0
}

function pickSeats(s: AppState, zoneId: ZoneId, count: number) {
  const zone = getZone(zoneId)
  return zone ? availableSeats(zone, s.tickets).slice(0, count) : []
}

function addTicket(s: AppState): AppState {
  const booked = s.tickets.find((t) => t.gameId === (s.gameId ?? OPEN_GAME_ID))
  if (booked) return { ...s, currentTicketId: booked.id }
  const count = s.count ?? 1
  const zone = s.zone ?? '나'
  const ticket: Ticket = {
    id: `t${s.ticketSerial}`,
    gameId: s.gameId ?? OPEN_GAME_ID,
    zone,
    seats: s.seats.length === count ? s.seats : pickSeats(s, zone, count),
    count,
    recipientId: s.recipientId,
    total: totalFor(count),
    received: false,
  }
  return {
    ...s,
    ...EMPTY_BOOKING,
    tickets: [...s.tickets, ticket],
    currentTicketId: ticket.id,
    ticketSerial: s.ticketSerial + 1,
  }
}

/** 검토용 바로가기로 중간 화면을 열 때 앞 단계에서 정했을 값을 채운다. */
function prepareFor(s: AppState, to: ScreenId): AppState {
  let next = { ...s }
  const bookingFlow: ScreenId[] = ['5', '6-1', '6-2', '6-3', '7', '8', '8-1', '8-2']
  if (bookingFlow.includes(to)) {
    next.registration = 'done'
    next.senior = cleanPerson(next.senior, SENIOR)
    if (next.family.length === 0) next.viewMode = 'senior'
  }
  if (['6-1', '6-2', '6-3', '7'].includes(to)) next.gameId ??= OPEN_GAME_ID
  if (['6-2', '6-3', '7'].includes(to)) next.count ??= 2
  if (['6-3', '7'].includes(to)) next.zone ??= '나'
  if (to === '7' && next.zone && next.seats.length !== next.count) {
    next.seats = pickSeats(next, next.zone, next.count ?? 1)
  }
  if ((to === '8' || to === '8-2') && !next.tickets.some((t) => t.id === next.currentTicketId)) {
    next = addTicket({ ...next, count: next.count ?? 2 })
  }
  return next
}

function useSeniorState() {
  const [state, setState] = useState<AppState>(INITIAL)
  const [loaded, setLoaded] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setState((s) => ({ ...s, ...readSaved() }))
    setLoaded(true)
  }, [])

  const { registration, senior, family, viewMode, tickets, ticketSerial, within24h, phoneOpen } = state
  useEffect(() => {
    if (!loaded) return
    writeSaved({ registration, senior, family, viewMode, tickets, ticketSerial, within24h, phoneOpen })
  }, [loaded, registration, senior, family, viewMode, tickets, ticketSerial, within24h, phoneOpen])

  const later = useCallback((fn: () => void) => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(fn, AUTO_NOTICE_MS)
  }, [])

  const actions = useMemo(
    () => ({
      go: (to: ScreenId) => setState((s) => goTo({ ...s, overlay: null }, to)),
      back: () =>
        setState((s) => {
          if (s.screen === '2' || s.history.length === 0) return { ...s, screen: '1', history: [] }
          const history = [...s.history]
          const prev = history.pop() as ScreenId
          return { ...s, screen: prev, history }
        }),
      // 이미 홈(화면 2)이면 맨 앞 화면으로 간다. 눌러도 그대로면 고장처럼 보인다.
      home: () =>
        setState((s) =>
          s.screen === '2'
            ? { ...s, screen: '1', history: [], overlay: null }
            : { ...s, screen: '2', history: ['1'], overlay: null },
        ),
      jump: (to: ScreenId) => {
        if (timer.current) clearTimeout(timer.current)
        setState((s) => {
          const prepared = prepareFor({ ...s, overlay: null }, to)
          const history: ScreenId[] = to === '1' ? [] : to === '2' ? ['1'] : ['1', '2']
          return { ...prepared, screen: to, history }
        })
      },
      askReset: () => setState((s) => ({ ...s, overlay: { kind: 'resetConfirm' } })),
      reset: () => {
        if (timer.current) clearTimeout(timer.current)
        setState(INITIAL)
      },

      startQueue: () => {
        setState((s) => ({ ...s, overlay: { kind: 'queue' } }))
        later(() => setState((s) => ({ ...s, overlay: null, screen: '2', history: ['1'] })))
      },

      startBooking: () =>
        setState((s) => {
          if (isUnregisteredFamily(s)) return goTo(s, '2')
          if (s.registration === 'done') return goTo(s, '5')
          return goTo({ ...s, afterFamily: '5' }, s.registration === 'waiting' ? '3-1' : '3')
        }),
      startFamilyRegister: () =>
        setState((s) => {
          const to = s.registration === 'done' ? '4' : s.registration === 'waiting' ? '3-1' : '3'
          return goTo({ ...s, afterFamily: '2' }, to)
        }),

      setSenior: (change: Partial<Person>) =>
        setState((s) => ({ ...s, senior: { ...s.senior, ...change } })),
      completeRegistration: () =>
        setState((s) => ({
          ...s,
          senior: cleanPerson(s.senior, SENIOR),
          registration: 'done',
          overlay: { kind: 'registered' },
        })),
      finishRegistration: () =>
        setState((s) => ({ ...s, overlay: null, screen: '4', history: ['1', '2'] })),
      demoRegister: () =>
        setState((s) => ({
          ...s,
          senior: cleanPerson(s.senior, SENIOR),
          registration: 'done',
          afterFamily: '5',
          screen: '4',
          history: ['1', '2'],
        })),

      applyByFamily: () =>
        setState((s) => ({ ...s, senior: cleanPerson(s.senior, SENIOR), registration: 'waiting' })),
      agreeByPhone: () =>
        setState((s) => {
          const applicant = FAMILY_CANDIDATES[0]
          const known = s.family.some((f) => f.id === applicant.id)
          return {
            ...s,
            registration: 'done',
            family: known || s.family.length >= MAX_FAMILY ? s.family : [...s.family, applicant],
            familyDraft: null,
            viewMode: 'family',
            overlay: { kind: 'proxyAgreed' },
          }
        }),
      finishProxy: () =>
        setState((s) => ({ ...s, overlay: null, screen: '5', history: ['1', '2'] })),

      setFamilyDraft: (change: Partial<Person & Pick<FamilyMember, 'relation'>>) =>
        setState((s) => {
          const draft = s.familyDraft ?? nextFamily(s.family)
          return draft ? { ...s, familyDraft: { ...draft, ...change } } : s
        }),
      addFamily: () =>
        setState((s) => {
          const example = nextFamily(s.family)
          if (!example) return s
          const member = { ...(s.familyDraft ?? example), ...cleanPerson(s.familyDraft, example) }
          return {
            ...s,
            familyDraft: null,
            family: [...s.family, member],
            overlay: { kind: 'familyAdded', member },
          }
        }),
      removeFamily: (id: string) =>
        setState((s) => ({
          ...s,
          family: s.family.filter((f) => f.id !== id),
          familyDraft: null,
          recipientId: s.recipientId === id ? 'self' : s.recipientId,
          tickets: s.tickets.map((t) => (t.recipientId === id ? { ...t, recipientId: 'self' } : t)),
          viewMode: s.family.length <= 1 ? 'senior' : s.viewMode,
        })),
      finishFamily: () =>
        setState((s) =>
          goTo({ ...s, overlay: null }, isUnregisteredFamily(s) ? '2' : s.afterFamily),
        ),

      setViewMode: (viewMode: 'senior' | 'family') => {
        setState((s) => ({
          ...s,
          viewMode,
          overlay:
            viewMode === 'family' && s.viewMode !== 'family' && s.family.length > 0
              ? { kind: 'familyMode' }
              : s.overlay,
        }))
        later(() =>
          setState((s) => (s.overlay?.kind === 'familyMode' ? { ...s, overlay: null } : s)),
        )
      },

      chooseGame: (gameId: string) =>
        setState((s) => goTo({ ...s, ...EMPTY_BOOKING, gameId }, '6-1')),
      chooseCount: (count: 1 | 2) =>
        setState((s) => goTo({ ...s, count, zone: null, seats: [] }, '6-2')),
      chooseZone: (zone: ZoneId) => setState((s) => goTo({ ...s, zone, seats: [] }, '6-3')),
      setSeats: (seats: string[]) => setState((s) => ({ ...s, seats })),
      setRecipient: (recipientId: string) => setState((s) => ({ ...s, recipientId })),

      pay: () => {
        setState((s) => ({ ...s, overlay: { kind: 'paying' } }))
        later(() =>
          setState((s) => ({
            ...addTicket(s),
            overlay: null,
            screen: '8',
            history: ['1', '2'],
          })),
        )
      },

      confirmCancel: () =>
        setState((s) => ({
          ...s,
          tickets: s.tickets.filter((t) => t.id !== s.currentTicketId),
          currentTicketId: null,
          overlay: { kind: 'cancelled' },
        })),

      openTicket: (id: string) => setState((s) => goTo({ ...s, currentTicketId: id }, '8-2')),
      receiveTicket: (id: string) =>
        setState((s) => ({
          ...s,
          tickets: s.tickets.map((t) => (t.id === id ? { ...t, received: true } : t)),
        })),
      skipTo24h: () => setState((s) => ({ ...s, within24h: true })),

      openPhone: () =>
        setState((s) =>
          s.phoneOpen
            ? goTo({ ...s, overlay: null }, '9')
            : { ...s, overlay: { kind: 'phoneClosed' } },
        ),
      setPhoneOpen: (open: boolean) => setState((s) => ({ ...s, phoneOpen: open })),

      show: (kind: 'soldOut' | 'seatTaken' | 'seatFull' | 'cancelConfirm') =>
        setState((s) => ({ ...s, overlay: { kind } })),
      closeOverlay: () => setState((s) => ({ ...s, overlay: null })),
    }),
    [later],
  )

  return { state, actions }
}

type Store = ReturnType<typeof useSeniorState>

const SeniorContext = createContext<Store | null>(null)

export function SeniorProvider({ children }: { children: React.ReactNode }) {
  const store = useSeniorState()
  return <SeniorContext.Provider value={store}>{children}</SeniorContext.Provider>
}

export function useSenior() {
  const ctx = useContext(SeniorContext)
  if (!ctx) throw new Error('useSenior must be used inside SeniorProvider')
  return ctx
}

export function ticketsLabel(count: 1 | 2) {
  return count === 2 ? '시니어 표 1장, 동반 가족 표 1장' : '시니어 표 1장'
}

export function recipientLabel(recipientId: string, family: FamilyMember[], seniorName: string) {
  const member = family.find((f) => f.id === recipientId)
  return member ? `${member.relation} ${member.name} 님` : `${seniorName} 님 (본인)`
}
