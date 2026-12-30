export type ScreenId =
  | '1'
  | '2'
  | '3'
  | '3-1'
  | '4'
  | '5'
  | '6-1'
  | '6-2'
  | '6-3'
  | '7'
  | '8'
  | '8-1'
  | '8-2'
  | '9'
  | '10'
  | '11'

export type ZoneId = '가' | '나' | '다' | '라'

export type Game = {
  id: string
  dateLabel: string
  shortDate: string
  timeLabel: string
  opponent: string
  status: 'soldout' | 'open' | 'upcoming' | 'closed'
  opensLabel?: string
  ticketOpenLabel: string
}

export const RELATIONS = ['딸', '아들', '사위', '며느리', '손자', '손녀'] as const
export type Relation = (typeof RELATIONS)[number]

export type FamilyMember = {
  id: string
  relation: Relation
  name: string
  phone: string
}

export type Zone = {
  id: ZoneId
  available: string[]
}

export const SCREENS: { id: ScreenId; name: string }[] = [
  { id: '1', name: '롯데 앱 예매' },
  { id: '2', name: '시니어 예매 홈' },
  { id: '3', name: '시니어 등록' },
  { id: '3-1', name: '가족이 대신 신청' },
  { id: '4', name: '가족 등록' },
  { id: '5', name: '경기 선택' },
  { id: '6-1', name: '인원 고르기' },
  { id: '6-2', name: '구역 고르기' },
  { id: '6-3', name: '자리 고르기' },
  { id: '7', name: '확인·결제' },
  { id: '8', name: '예매 완료' },
  { id: '8-1', name: '내 표 보기' },
  { id: '8-2', name: '표 받기' },
  { id: '9', name: '전화 도움' },
  { id: '10', name: '매표소 안내' },
  { id: '11', name: '글자로 문의하기' },
]

export function screenName(id: ScreenId) {
  return SCREENS.find((s) => s.id === id)?.name ?? ''
}

export const TODAY_LABEL = '6월 8일 (월)'

export const SENIOR = { name: '김순자', birth: '1956년 3월 1일', phone: '010-0000-0000' }

/** 등록 화면에서 고쳐 쓸 수 있는 정보 */
export type Person = { name: string; phone: string }

export const NAME_MAX = 20

const digitsOf = (phone: string) => phone.replace(/\D/g, '')

export const isPhone = (phone: string) => /^0\d{8,10}$/.test(digitsOf(phone))

/** 010-0000-0000처럼 줄표를 넣는다. 전화번호가 아니면 그대로 둔다. */
export function formatPhone(phone: string) {
  if (!isPhone(phone)) return phone
  return digitsOf(phone).replace(/^(02|\d{3})(\d{3,4})(\d{4})$/, '$1-$2-$3')
}

export const FAMILY_CANDIDATES: FamilyMember[] = [
  { id: 'daughter', relation: '딸', name: '김지은', phone: '010-0000-0001' },
  { id: 'son', relation: '아들', name: '김민수', phone: '010-0000-0002' },
]

export const MAX_FAMILY = 2

export const PRICES = { senior: 5000, companion: 10000 }

export const GAMES: Game[] = [
  {
    id: '0613',
    dateLabel: '6월 13일 (토)',
    shortDate: '6월 13일',
    timeLabel: '오후 5시',
    opponent: '두산',
    status: 'soldout',
    ticketOpenLabel: '6월 12일 (금) 오후 5시',
  },
  {
    id: '0614',
    dateLabel: '6월 14일 (일)',
    shortDate: '6월 14일',
    timeLabel: '오후 5시',
    opponent: '두산',
    status: 'open',
    ticketOpenLabel: '6월 13일 (토) 오후 5시',
  },
  {
    id: '0627',
    dateLabel: '6월 27일 (토)',
    shortDate: '6월 27일',
    timeLabel: '오후 5시',
    opponent: '한화',
    status: 'upcoming',
    opensLabel: '6월 13일 (토) 오후 2시',
    ticketOpenLabel: '6월 26일 (금) 오후 5시',
  },
]

export const OPEN_GAME_ID = '0614'

export const ROWS = 11
export const SEATS_PER_ROW = 5

export const ZONES: Zone[] = [
  {
    id: '가',
    available: ['1-3', '2-1', '2-4', '4-2', '5-3', '7-5', '8-2', '10-1', '10-4'],
  },
  {
    id: '나',
    available: ['1-1', '1-5', '2-2', '3-2', '3-3', '4-4', '5-1', '5-5', '6-3', '7-1', '9-4', '11-2'],
  },
  {
    id: '다',
    available: ['1-2', '3-4', '4-1', '6-5', '8-3', '9-1', '11-4'],
  },
  {
    id: '라',
    available: ['2-3', '3-1', '4-5', '5-2', '6-4', '7-2', '8-5', '10-3', '11-1'],
  },
]

export const GENERAL_GAMES = [
  { date: '6월 14일 (일)', match: '롯데 대 두산', label: '예매하기' },
  { date: '6월 27일 (토)', match: '롯데 대 한화', label: '오픈 예정' },
]

export const FAQS = [
  {
    q: '가족도 같이 갈 수 있나요?',
    a: '네. 시니어 표를 살 때 동반 가족 표도 1장 살 수 있어요.',
  },
  { q: '표는 언제 받나요?', a: '경기 시작 24시간 전부터 앱에서 받을 수 있어요.' },
  { q: '경기장에 무엇을 가져가나요?', a: '시니어 본인의 신분증을 꼭 가져오세요.' },
  {
    q: '예매를 취소할 수 있나요?',
    a: "네. '내 표 보기'에서 표를 누르고 취소하세요. 2장을 샀다면 함께 취소돼요.",
  },
  {
    q: '전화 상담은 언제 하나요?',
    a: "평일은 오전 9시부터 오후 6시까지예요. 주말에는 사직 홈경기가 열리는 날에만 전화할 수 있어요. 경기가 없는 주말에는 '글자로 문의하기'를 이용해 주세요.",
  },
]

export const ASK_UNKNOWN = '정확히 알기 어려워요. 전화 도움으로 물어보세요.'
export const ASK_UNAVAILABLE = '지금은 AI가 답할 수 없어요. 전화 도움으로 물어보세요.'
export const ASK_MAX_LENGTH = 200

export const PHONE_HOURS = '평일 오전 9시부터 오후 6시까지'
export const PHONE_WEEKEND = '주말은 사직 홈경기가 열리는 날에만 연결돼요'
export const PHONE_NEXT = '다음 평일 오전 9시부터 전화할 수 있어요.'

export const IVR_LINES = ['상담은 1번', '다시 듣기는 별표', '모든 상담원이 통화 중']

export function getGame(id: string | null) {
  return GAMES.find((g) => g.id === id) ?? null
}

export function getZone(id: ZoneId | null) {
  return ZONES.find((z) => z.id === id) ?? null
}

type BookedSeats = { gameId: string; zone: ZoneId; seats: string[] }

/** 예시로 남아 있는 자리에서 이 기기로 예매한 자리를 뺀다. 취소하면 다시 늘어난다. */
export function availableSeats(zone: Zone, tickets: BookedSeats[]) {
  const booked = new Set(
    tickets.filter((t) => t.gameId === OPEN_GAME_ID && t.zone === zone.id).flatMap((t) => t.seats),
  )
  return zone.available.filter((seat) => !booked.has(seat))
}

export function remainingSeats(tickets: BookedSeats[]) {
  return ZONES.reduce((sum, z) => sum + availableSeats(z, tickets).length, 0)
}

export function won(n: number) {
  return `${n.toLocaleString('ko-KR')}원`
}

export function seatLabel(seat: string) {
  const [row, num] = seat.split('-')
  return `${row}열 ${num}번`
}

export function seatsLabel(zone: ZoneId, seats: string[]) {
  // '1열'과 '5번'이 다른 줄로 갈라지지 않게 붙임 빈칸을 쓴다.
  return `${zone}구역 ${seats.map((seat) => seatLabel(seat).replace(' ', '\u00a0')).join(', ')}`
}

export function totalFor(count: 1 | 2) {
  return count === 2 ? PRICES.senior + PRICES.companion : PRICES.senior
}
