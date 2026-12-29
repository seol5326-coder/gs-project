import type { Page } from '@playwright/test'
import { button, expect, expectText, heading, seat, test, ticketRow, viewAs } from './helpers'

/**
 * 발표 대본(docs/senior-booking-presentation.md)의 시연을 순서대로 누른다. 대본을 바꾸면 여기도 바꾼다.
 * DEMO_VIDEO=1이면 천천히 누르며 예비 영상을 남기고, 실제 AI 답을 받는다.
 */
const recording = !!process.env.DEMO_VIDEO
const QUESTION = '남편도 일흔 살인데 둘 다 시니어 표로 살 수 있나요?'

test.use(
  recording
    ? { viewport: { width: 402, height: 780 }, video: { mode: 'on', size: { width: 402, height: 780 } }, launchOptions: { slowMo: 900 } }
    : {},
)

/** 영상을 보는 사람이 화면을 읽을 시간을 준다. */
const look = (page: Page, seconds = 2) => (recording ? page.waitForTimeout(seconds * 1000) : Promise.resolve())

async function resetFromHome(page: Page) {
  await button(page, '처음으로', true).click()
  await button(page, '이전').click()
  await reset(page)
}

async function reset(page: Page) {
  await page.locator('main').getByRole('button', { name: /처음 상태로 되돌리기/ }).click()
  await page.getByRole('dialog').getByRole('button', { name: '되돌리기', exact: true }).click()
  await expect(heading(page, '롯데 앱 예매')).toBeVisible()
}

async function pickTwoSeats(page: Page) {
  await button(page, '이 경기 고르기').click()
  await button(page, /두 명/).click()
  await button(page, /나구역/).click()
  await seat(page, '1열 1번').click()
}

async function finishBooking(page: Page) {
  await seat(page, '1열 5번').click()
  await look(page)
  await button(page, '이 자리로 할게요').click()
  await look(page)
}

async function demo(page: Page) {
  // 시연 1. 본인이 예매
  await reset(page)
  await look(page)
  await button(page, /^시니어 예매/).click()
  await button(page, '표 예매하기').click()
  await look(page)
  await button(page, '휴대폰 본인인증 하기').click()
  await button(page, '다음', true).click()
  await button(page, '나중에 하기').click()
  await look(page)
  await pickTwoSeats(page)
  await button(page, '전화 도움').click()
  await expectText(page, '자리 고르기에 있어요')
  await look(page, 3)
  await button(page, '보던 화면으로 돌아가기').click()
  await expect(seat(page, '1열 1번')).toHaveAttribute('aria-pressed', 'true')
  await finishBooking(page)
  await button(page, /결제하기/).click()
  await expect(heading(page, '예매 완료')).toBeVisible()
  await look(page, 3)

  // 시연 2. 가족이 대신 신청하고 예매
  await resetFromHome(page)
  await button(page, /^시니어 예매/).click()
  await button(page, '표 예매하기').click()
  await button(page, '가족이 대신 신청하기').click()
  await button(page, '내 휴대폰으로 본인인증 하기').click()
  await expectText(page, '동의를 기다리고 있어요')
  await look(page)
  await button(page, '부모님이 동의한 장면 보기').click()
  await look(page)
  await button(page, '경기 고르러 가기').click()
  await expect(page.getByText('김순자 님 대신 예매 중')).toBeVisible()
  await pickTwoSeats(page)
  await finishBooking(page)
  await page.getByRole('radio', { name: '김지은' }).check()
  await button(page, /결제하기/).click()
  await expect(heading(page, '예매 완료')).toBeVisible()
  await button(page, '내 표 보기').click()
  await ticketRow(page).click()
  await button(page, '24시간 전으로 가기').click()
  await button(page, '표 받기', true).click()
  await expect(heading(page, '입장권')).toBeVisible()
  await look(page)
  await button(page, '처음으로', true).click()
  await viewAs(page, '시니어')
  await button(page, '내 표 보기').click()
  await ticketRow(page).click()
  await expect(heading(page, '입장권')).toBeVisible()
  await look(page)

  // 시연 3. 글자로 문의하기
  await button(page, '글자로 문의하기').click()
  await button(page, '경기장에 무엇을 가져가나요?').click()
  await expectText(page, '시니어 본인의 신분증을 꼭 가져오세요.')
  await look(page)
  await page.getByLabel('직접 물어보기').fill(QUESTION)
  await button(page, '물어보기', true).click()
  await expectText(page, `물어본 내용: ${QUESTION}`)
  if (recording) await expectText(page, '동반 가족')
  await look(page, 4)
  await button(page, '보던 화면으로 돌아가기').click()
}

test('발표 시연을 두 번 연속 끊김 없이 마친다', async ({ page }) => {
  test.setTimeout(recording ? 240_000 : 60_000)
  if (!recording) {
    await page.route('**/api/ask', (route) => route.fulfill({ json: { kind: 'answer', answer: '한 분은 동반 가족 표로 사세요.' } }))
  }
  await page.goto('/')
  await demo(page)
  if (recording) return
  await button(page, '처음으로', true).click()
  await button(page, '이전').click()
  await demo(page)
})
