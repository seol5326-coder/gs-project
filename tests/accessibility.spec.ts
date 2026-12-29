import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import {
  ONE_TICKET, button, expect, expectReadable, goToZones, heading, openHome, seat, test, ticketRow, walkThrough,
} from './helpers'

async function expectNoViolations(page: Page) {
  // 움직이는 중에는 색 대비가 잘못 재어지므로 끝난 뒤에 본다.
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))))
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' / ')}`)).toEqual([])
}

test('모든 화면이 접근성 자동 검사를 통과한다', async ({ page }) => {
  test.setTimeout(60_000)
  await walkThrough(page, expectNoViolations)
})

test.describe('좁은 휴대폰(320px)', () => {
  test.use({ viewport: { width: 320, height: 568 } })
  test('글자와 버튼이 잘리지 않고 20px 이상이다', async ({ page }) => {
    await walkThrough(page, expectReadable)
  })
})

test('알림창이 떠 있으면 뒤쪽 버튼으로 갈 수 없고, 닫으면 제자리로 돌아온다', async ({ page }) => {
  await openHome(page, { tickets: [ONE_TICKET], ticketSerial: 2 })
  await button(page, '내 표 보기').click()
  await ticketRow(page).click()
  await button(page, '예매 취소').press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toHaveAccessibleDescription(/예매를 취소할까요/)
  await expect(button(page, '그대로 두기')).toBeFocused()
  // inert 안의 버튼은 누를 수도 없고 낭독기에도 보이지 않는다.
  await expect(page.locator('[inert]').filter({ has: button(page, '처음으로') })).toHaveCount(1)
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab')
    expect(
      await page.evaluate(() => {
        const el = document.activeElement
        return !el || el === document.body || !!el.closest('[role="dialog"]')
      }),
    ).toBe(true)
  }
  await button(page, '그대로 두기').press('Enter')
  await expect(button(page, '예매 취소')).toBeFocused()

  await button(page, '예매 취소').press('Enter')
  await button(page, '예매 취소하기').press('Enter')
  await expect(button(page, '처음으로 가기')).toBeFocused()
})

test('화면이 바뀌면 새 화면의 제목으로 간다', async ({ page }) => {
  await openHome(page)
  await button(page, '표 예매하기').press('Enter')
  await expect(heading(page, '어느 경기')).toBeFocused()
})

test('자판이 올라와도 질문 쓰는 칸이 보인다', async ({ page }) => {
  await openHome(page)
  await button(page, '글자로 문의하기').click()
  await page.getByLabel('직접 물어보기').click()
  await page.setViewportSize({ width: 360, height: 400 })
  await expect(page.getByLabel('직접 물어보기')).toBeInViewport({ ratio: 1 })
})

test('낮은 화면에서는 아래쪽 안내가 좌석표를 덮지 않는다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await openHome(page)
  await goToZones(page, '한 명')
  await button(page, /나구역/).click()
  await seat(page, '1열 1번').click()
  await seat(page, '1열 1번').scrollIntoViewIfNeeded()
  await expect(button(page, '이 자리로 할게요')).not.toBeInViewport()
})
