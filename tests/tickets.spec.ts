import {
  DAUGHTER, ONE_TICKET, TWO_TICKETS, button, expect, expectText, goToZones, heading, openHome, pay, pickSeats,
  readSaved, reopen, test, ticketRow, viewAs,
} from './helpers'

test('24시간 전에는 받을 때를 알려주고, 받은 표는 새로고침해도 남는다 (T-1, T-3)', async ({ page }) => {
  await openHome(page, { tickets: [ONE_TICKET], ticketSerial: 2 })
  await button(page, '내 표 보기').click()
  await expectText(page, '아직 못 받음')
  await ticketRow(page).click()
  await expectText(page, '6월 13일 (토) 오후 5시부터')
  await expect(button(page, '표 받기', true)).toHaveCount(0)
  await button(page, '24시간 전으로 가기').click()
  await button(page, '표 받기', true).click()
  await expectText(page, '1열 1번', '신분증')
  await reopen(page)
  await button(page, '내 표 보기').click()
  await expectText(page, '상태: 받음')
})

test('24시간 안쪽에 예매하면 바로 표를 받는다 (T-1)', async ({ page }) => {
  await openHome(page, { within24h: true })
  await goToZones(page, '한 명')
  await pickSeats(page, '가', '1열 3번')
  await pay(page)
  await expectText(page, '지금 바로 표를 받을 수 있어요')
  await button(page, '내 표 보기').click()
  await ticketRow(page).click()
  await button(page, '표 받기', true).click()
  await expect(heading(page, '입장권')).toBeVisible()
})

test('가족이 예매하고 받은 표를 시니어도 본다 (T-2)', async ({ page }) => {
  await openHome(page, { family: [DAUGHTER] })
  await viewAs(page, '가족')
  await goToZones(page, '두 명')
  await pickSeats(page, '나', '1열 1번', '1열 5번')
  await page.getByRole('radio', { name: '김지은' }).check()
  await pay(page)

  await button(page, '처음으로 가기').click()
  await viewAs(page, '시니어')
  await button(page, '내 표 보기').click()
  await ticketRow(page).click()
  await button(page, '24시간 전으로 가기').click()
  await expectText(page, '딸 김지은 님이 받을 표예요')
  await expect(button(page, '표 받기', true)).toHaveCount(0)

  await button(page, '처음으로').click()
  await viewAs(page, '가족')
  await button(page, '내 표 보기').click()
  await ticketRow(page).click()
  await button(page, '표 받기', true).click()
  await expect(heading(page, '입장권')).toBeVisible()

  await button(page, '처음으로').click()
  await viewAs(page, '시니어')
  await button(page, '내 표 보기').click()
  await ticketRow(page).click()
  await expectText(page, '입장권', '1열 1번', '1열 5번')
})

for (const received of [false, true]) {
  test(`${received ? '받은' : '받기 전'} 표 2장을 되물은 뒤 함께 취소한다 (T-4, T-5)`, async ({ page }) => {
    await openHome(page, { within24h: received, tickets: [{ ...TWO_TICKETS, received }], ticketSerial: 2 })
    await button(page, '표 예매하기').click()
    await expectText(page, '남은 자리 35석', '이미 예매했어요')
    await button(page, '예매한 표 보기').click()
    await button(page, '예매 취소').click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('2장을 함께 취소해요')
    await expect(dialog).toContainText('취소 마감과 수수료는 구단 규정에 따라요')
    await button(page, '그대로 두기').click()
    expect((await readSaved(page)).tickets).toHaveLength(1)

    await button(page, '예매 취소').click()
    await button(page, '예매 취소하기').click()
    await expect(page.getByText('예매를 취소했어요')).toBeVisible()
    await reopen(page)
    await button(page, '내 표 보기').click()
    await expectText(page, '아직 예매한 표가 없어요')
    await button(page, '표 예매하기').click()
    await expectText(page, '남은 자리 37석')
  })
}

test('예매 완료에서 이전을 눌러도 다시 결제하지 않는다', async ({ page }) => {
  await openHome(page)
  await goToZones(page, '한 명')
  await pickSeats(page, '가', '1열 3번')
  await pay(page)
  await button(page, '이전').click()
  await expect(button(page, '매표소 안내')).toBeVisible()
  expect((await readSaved(page)).tickets).toHaveLength(1)
})

test('되돌리기는 한 번 되묻고 모두 지운다 (S-3)', async ({ page }) => {
  await openHome(page, { family: [DAUGHTER], tickets: [ONE_TICKET], ticketSerial: 2, within24h: true })
  await button(page, '이전').click()
  await button(page, '처음 상태로 되돌리기').click()
  await button(page, '그대로 두기').click()
  expect((await readSaved(page)).tickets).toHaveLength(1)
  await button(page, '처음 상태로 되돌리기').click()
  await button(page, '되돌리기', true).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await readSaved(page)).toMatchObject({ registration: 'none', family: [], tickets: [], within24h: false })
})

test('저장된 표가 망가져 있어도 내 표 보기가 열린다 (S-1)', async ({ page }) => {
  await openHome(page, { tickets: [{ id: '망가진 표' }, ONE_TICKET], ticketSerial: 2 })
  await button(page, '내 표 보기').click()
  await expect(ticketRow(page)).toHaveCount(1)
})
