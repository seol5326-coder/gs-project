import type { Page } from '@playwright/test'
import { createLimiter } from '../lib/limit'
import { FAQS } from '../lib/senior-data'
import { button, expect, expectText, goToZones, heading, openHome, seat, test } from './helpers'

async function ask(page: Page, question: string) {
  await page.getByLabel('직접 물어보기').fill(question)
  await button(page, '물어보기', true).click()
}

test('자리를 고르다 도움에 다녀와도 고른 자리가 남는다 (H-2, H-3, A-8)', async ({ page }) => {
  await openHome(page)
  await goToZones(page, '두 명')
  await button(page, /나구역/).click()
  await seat(page, '1열 1번').click()
  for (const help of ['전화 도움', '글자로 문의하기']) {
    await button(page, help).click()
    await expect(heading(page, help === '전화 도움' ? '상담원과 바로 연결' : help)).toBeVisible()
    if (help === '전화 도움') await expectText(page, '자리 고르기에 있어요', '평일 오전 9시부터 오후 6시까지')
    await button(page, '보던 화면으로 돌아가기').click()
    await expect(seat(page, '1열 1번')).toHaveAttribute('aria-pressed', 'true')
  }
})

test('상담 시간이 아니면 글자로 문의하기로 안내한다 (H-6)', async ({ page }) => {
  await openHome(page)
  await button(page, '전화 상담 시간이 아닐 때로 바꾸기').click()
  await button(page, '전화 도움').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('평일 오전 9시부터 오후 6시까지')
  await dialog.getByRole('button', { name: '글자로 문의하기' }).click()
  await expect(heading(page, '글자로 문의하기')).toBeVisible()
})

test('AI 연결이 안 되면 전화 도움으로 안내하고, 정해 둔 답은 그대로 나온다 (A-2, A-6)', async ({ page }) => {
  await page.route('**/api/ask', (route) => route.abort())
  await openHome(page, { phoneOpen: false })
  await button(page, '글자로 문의하기').click()
  await ask(page, '주차장이 있나요?')
  await expectText(page, '지금은 AI가 답할 수 없어요. 전화 도움으로 물어보세요.', '다음 평일 오전 9시부터')
  for (const faq of FAQS) {
    await button(page, faq.q).click()
    await expectText(page, faq.a)
  }
})

test('API 키가 없으면 서버가 답할 수 없다고 알린다 (A-6)', async ({ request }) => {
  test.skip(!!process.env.BASE_URL, '배포된 주소에는 키가 있을 수 있고, 실제 사용 한도를 쓴다')
  const answer = await request.post('/api/ask', { data: { question: '주차장이 있나요?' } })
  expect(await answer.json()).toEqual({ kind: 'unavailable' })
  const tooLong = await request.post('/api/ask', { data: { question: '가'.repeat(201) } })
  expect(tooLong.status()).toBe(400)
})

test('기다리는 동안 답을 쓰고 있다고 보여준다 (A-5, A-9)', async ({ page }) => {
  const replies = [{ kind: 'answer', answer: '두 장까지 살 수 있어요.' }, { kind: 'unknown' }]
  let release = () => {}
  await page.route('**/api/ask', async (route) => {
    await new Promise<void>((resolve) => (release = resolve))
    await route.fulfill({ json: replies.shift() })
  })
  await openHome(page)
  await button(page, '글자로 문의하기').click()

  await ask(page, '몇 장 살 수 있나요?')
  await expectText(page, '답을 쓰고 있어요')
  release()
  await expectText(page, '두 장까지 살 수 있어요.')
  await expect(page.getByText('답을 쓰고 있어요')).toHaveCount(0)

  await ask(page, '내일 날씨 어때요?')
  await expectText(page, '답을 쓰고 있어요')
  release()
  await expectText(page, '정확히 알기 어려워요. 전화 도움으로 물어보세요.')
  await page.locator('main').getByRole('button', { name: '전화 도움' }).click()
  await expect(heading(page, '상담원과 바로 연결')).toBeVisible()
})

test('한 사람은 1분에 5번, 하루 50번까지만 AI에게 묻는다', () => {
  const minute = 60_000
  const start = Date.now()
  const takeTurn = createLimiter(5, 50)
  for (let i = 0; i < 5; i++) expect(takeTurn('가', start)).toBe(true)
  expect(takeTurn('가', start)).toBe(false)
  expect(takeTurn('나', start)).toBe(true)
  for (let i = 1; i <= 45; i++) expect(takeTurn('가', start + i * minute)).toBe(true)
  expect(takeTurn('가', start + 60 * minute)).toBe(false)
  expect(takeTurn('가', start + 25 * 60 * minute)).toBe(true)
})
