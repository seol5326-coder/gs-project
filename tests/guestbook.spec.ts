import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { button, expect, expectReadable, heading, test } from './helpers'

/** 실제 DB 대신 브라우저 쪽에서 답한다. 배포된 주소에서 돌려도 글이 남지 않는다. */
async function fakeGuestbook(page: Page) {
  const entries = [{ id: 1, message: '가'.repeat(200), createdAt: '2026-12-30T03:00:00Z' }]
  await page.route('**/api/guestbook', async (route) => {
    if (route.request().method() === 'GET') return route.fulfill({ json: { entries } })
    const { message } = route.request().postDataJSON()
    const entry = { id: entries.length + 1, message, createdAt: '2026-12-30T04:00:00Z' }
    entries.unshift(entry)
    return route.fulfill({ status: 201, json: { entry } })
  })
}

test('첫 화면에서 방명록으로 가서 글을 남기고 돌아온다', async ({ page }) => {
  await fakeGuestbook(page)
  await page.goto('/')
  await page.getByRole('link', { name: '방명록 남기기' }).click()
  await expect(heading(page, '방명록')).toBeVisible()
  await expect(button(page, '글 남기기')).toBeDisabled()
  await page.getByLabel('남길 말').fill('<b>잘 봤어요</b>')
  await button(page, '글 남기기').click()
  await expect(page.getByRole('status')).toHaveText('글을 남겼어요. 고맙습니다.')
  // 태그를 써도 글자 그대로 보인다.
  await expect(page.getByRole('listitem').first()).toContainText('<b>잘 봤어요</b>')
  await expect(page.getByLabel('남길 말')).toHaveValue('')
  await page.getByRole('link', { name: '첫 화면으로' }).click()
  await expect(button(page, /^시니어 예매/)).toBeVisible()
})

test('방명록이 좁은 휴대폰에서도 읽기 쉽고 접근성 검사를 통과한다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await fakeGuestbook(page)
  await page.goto('/guestbook')
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expectReadable(page)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map((v) => v.id)).toEqual([])
})

test('글을 남기지 못하면 알리고 쓴 글을 지우지 않는다', async ({ page }) => {
  await page.route('**/api/guestbook', (route) => route.fulfill({ status: 503, json: {} }))
  await page.goto('/guestbook')
  await expect(button(page, '다시 불러오기')).toBeVisible()
  await page.getByLabel('남길 말').fill('안녕하세요')
  await button(page, '글 남기기').click()
  await expect(page.getByRole('status')).toContainText('글을 남기지 못했어요')
  await expect(page.getByLabel('남길 말')).toHaveValue('안녕하세요')
})

test('서버는 빈 글과 긴 글을 받지 않고, DB가 없으면 503으로 답한다', async ({ request }) => {
  for (const message of ['  ', '가'.repeat(201), 1]) {
    expect((await request.post('/api/guestbook', { data: { message } })).status()).toBe(400)
  }
  test.skip(!!process.env.BASE_URL, '배포된 주소에는 DB가 있다')
  expect((await request.get('/api/guestbook')).status()).toBe(503)
})
