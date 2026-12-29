import { test as base, expect, type Page } from '@playwright/test'

const STORAGE_KEY = 'senior-booking-v1'

export const DAUGHTER = { id: 'daughter', relation: '딸', name: '김지은', phone: '010-0000-0001' }
export const SON = { id: 'son', relation: '아들', name: '김민수', phone: '010-0000-0002' }

export const ONE_TICKET = {
  id: 't1',
  gameId: '0614',
  zone: '나',
  seats: ['1-1'],
  count: 1,
  recipientId: 'self',
  total: 5000,
  received: false,
}
export const TWO_TICKETS = { ...ONE_TICKET, seats: ['1-1', '1-5'], count: 2, total: 15000 }

const REGISTERED = {
  registration: 'done',
  family: [] as unknown[],
  viewMode: 'senior',
  tickets: [] as unknown[],
  ticketSerial: 1,
  within24h: false,
  phoneOpen: true,
}
type Saved = typeof REGISTERED

/** 모든 테스트에서 화면 오류와 가로 넘침이 없는지 함께 본다. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      const network = m.text().startsWith('Failed to load resource')
      const analytics = `${m.text()} ${m.location().url}`.includes('_vercel')
      if (m.type() === 'error' && !network && !analytics) errors.push(m.text())
    })
    await use(page)
    expect(errors).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  },
})
export { expect }

export const button = (page: Page, name: string | RegExp, exact = false) =>
  page.getByRole('button', { name, exact })
export const heading = (page: Page, name: string) => page.getByRole('heading', { name })
export const seat = (page: Page, label: string) =>
  page.getByRole('button', { name: new RegExp(`^${label},`) })
export const ticketRow = (page: Page) => button(page, /6월 14일/)

export async function expectText(page: Page, ...texts: string[]) {
  for (const text of texts) await expect(page.locator('main')).toContainText(text)
}

/** 화면 1에서 시니어 예매 홈으로 들어간다. */
export async function enterHome(page: Page) {
  await button(page, /^시니어 예매/).click()
  await expect(button(page, '매표소 안내')).toBeVisible()
}

/** 저장된 내용이 있는 상태로 앱을 열어 홈까지 간다. null이면 처음 온 사용자다. */
export async function openHome(page: Page, saved: Partial<Saved> | null = {}, path = '/') {
  if (saved) {
    await page.addInitScript(
      ([key, value]) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, value)
      },
      [STORAGE_KEY, JSON.stringify({ ...REGISTERED, ...saved })],
    )
  }
  await page.goto(path)
  await enterHome(page)
}

export async function reopen(page: Page) {
  await page.reload()
  await enterHome(page)
}

export const readSaved = (page: Page): Promise<Saved> =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), STORAGE_KEY)

export async function goToZones(page: Page, people: '한 명' | '두 명') {
  await button(page, '표 예매하기').click()
  await button(page, '이 경기 고르기').click()
  await button(page, new RegExp(people)).click()
  await expect(heading(page, '어느 구역')).toBeVisible()
}

export async function pickSeats(page: Page, zone: string, ...labels: string[]) {
  await button(page, new RegExp(`${zone}구역`)).click()
  for (const label of labels) await seat(page, label).click()
  await button(page, '이 자리로 할게요').click()
  await expect(heading(page, '맞는지 확인')).toBeVisible()
}

export async function pay(page: Page) {
  await button(page, /결제하기/).click()
  await expect(heading(page, '예매 완료')).toBeVisible()
}

export async function registerByPhone(page: Page) {
  await button(page, '휴대폰 본인인증 하기').click()
  await button(page, '다음', true).click()
  await expect(heading(page, '대신 예매할 가족')).toBeVisible()
}

export async function viewAs(page: Page, who: '시니어' | '가족') {
  await page.getByRole('radio', { name: who === '가족' ? '가족으로 보기' : '시니어로 보기' }).click()
  await expect(page.getByText('지금 김순자 님 대신 예매하고 있어요')).toBeHidden()
}

/** 화면 밖으로 잘린 글자와 버튼, 20px보다 작은 글자를 찾는다. 그림과 검토용 목록은 뺀다. */
export async function expectReadable(page: Page) {
  const problems = await page.evaluate(() => {
    const found: string[] = []
    const outside = (r: DOMRect) => r.width > 1 && (r.left < -1 || r.right > innerWidth + 1)
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (texts.nextNode()) {
      const node = texts.currentNode
      const parent = node.parentElement
      const text = node.textContent?.trim()
      if (!text || !parent?.checkVisibility() || parent.closest('script, style, pre, .sr-only, next-route-announcer')) continue
      const range = document.createRange()
      range.selectNodeContents(node)
      if ([...range.getClientRects()].some(outside)) found.push(`잘린 글자: ${text}`)
      if (parseFloat(getComputedStyle(parent).fontSize) < 20) found.push(`작은 글자: ${text}`)
    }
    for (const el of document.querySelectorAll('button, input')) {
      if (el.checkVisibility() && outside(el.getBoundingClientRect())) found.push(`잘린 버튼: ${el.textContent}`)
    }
    return found
  })
  expect(problems).toEqual([])
}

/** 예매와 표 화면을 차례로 지나며 화면마다 check를 부른다. */
export async function walkThrough(page: Page, check: (page: Page) => Promise<void>, path = '/') {
  await page.goto(path)
  await check(page)
  await openHome(page, null, path)
  await check(page)
  await button(page, '매표소 안내').click()
  await check(page)
  await button(page, '처음으로').click()
  await button(page, '글자로 문의하기').click()
  await check(page)
  await button(page, '처음으로').click()
  await button(page, '전화 도움').click()
  await check(page)
  await button(page, '처음으로').click()
  await button(page, '표 예매하기').click()
  await check(page)
  await button(page, '가족이 대신 신청하기').click()
  await check(page)
  await button(page, '내 휴대폰으로 본인인증').click()
  await check(page)
  await button(page, '부모님이 동의한 장면').click()
  await check(page)
  await button(page, '경기 고르러 가기').click()
  await check(page)
  await button(page, '이 경기 고르기').click()
  await check(page)
  await button(page, /두 명/).click()
  await check(page)
  await button(page, /나구역/).click()
  await check(page)
  await seat(page, '1열 1번').click()
  await seat(page, '1열 5번').click()
  await check(page)
  await button(page, '이 자리로 할게요').click()
  await check(page)
  await page.getByRole('radio', { name: '김지은' }).check()
  await pay(page)
  await check(page)
  await button(page, '예매 취소').click()
  await check(page)
  await button(page, '그대로 두기').click()
  await button(page, '내 표 보기').click()
  await check(page)
  await ticketRow(page).click()
  await check(page)
  await button(page, '24시간 전으로 가기').click()
  await button(page, '표 받기', true).click()
  await check(page)
  await button(page, '처음으로').click()
  await button(page, '가족 등록').click()
  await check(page)
}

/** 예시 데이터에 없는 상태를 보려고, 내려받는 코드 속 예시 값을 바꾼다. */
export async function patchExampleData(page: Page, from: RegExp, to: string) {
  let patched = false
  await page.route('**/_next/static/**/*.js*', async (route) => {
    const response = await route.fetch()
    const body = await response.text()
    if (from.test(body)) patched = true
    await route.fulfill({ response, body: body.replace(from, to) })
  })
  return () => expect(patched, '예시 데이터를 찾지 못했다').toBe(true)
}
