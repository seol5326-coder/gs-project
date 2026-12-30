import { button, expect, test } from './helpers'

test.use({ viewport: { width: 1280, height: 900 } })

test('컴퓨터 화면에서 바로가기 목록은 ?list=on일 때만 보인다', async ({ page }) => {
  const list = page.getByRole('navigation', { name: '검토용 화면 바로가기' })
  await page.goto('/?list=on')
  await expect(list).toBeVisible()
  await page.goto('/')
  await expect(button(page, /^시니어 예매/)).toBeVisible()
  await page.waitForLoadState('networkidle')
  await expect(list).toHaveCount(0)
})
