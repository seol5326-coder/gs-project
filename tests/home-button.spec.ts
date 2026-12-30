import { ONE_TICKET, button, expect, heading, openHome, readSaved, test } from './helpers'

test("홈에서 '처음으로'를 누르면 맨 앞 화면으로 가고, 예매 내역은 남는다", async ({ page }) => {
  await openHome(page, { tickets: [ONE_TICKET], ticketSerial: 2 })
  await button(page, '처음으로', true).click()
  await expect(heading(page, '롯데 앱 예매')).toBeVisible()
  expect((await readSaved(page)).tickets).toHaveLength(1)
})

test("다른 화면에서 '처음으로'를 누르면 빠르게 두 번 눌러도 홈에서 멈춘다", async ({ page }) => {
  await openHome(page)
  await button(page, '표 예매하기').click()
  await expect(heading(page, '어느 경기')).toBeVisible()
  await button(page, '처음으로', true).dblclick()
  await expect(button(page, '매표소 안내')).toBeVisible()
  await button(page, '매표소 안내').click()
  await button(page, '처음으로', true).press('Enter')
  await expect(button(page, '표 예매하기')).toBeVisible()
})
