import AxeBuilder from '@axe-core/playwright'
import {
  button, expect, expectReadable, expectText, goToZones, heading, openHome, pay, pickSeats, readSaved, registerByPhone, reopen, test, ticketRow,
} from './helpers'

test('직접 쓴 이름과 전화번호로 등록하고, 표에도 그 이름이 나온다', async ({ page }) => {
  const sent: string[] = []
  page.on('request', (r) => sent.push(`${r.url()} ${r.postData() ?? ''}`))
  await openHome(page, null)
  await button(page, '표 예매하기').click()
  await page.getByLabel('이름').click()
  await page.keyboard.type('박말순')
  await page.getByLabel('휴대폰').fill('01012345678')

  // 도움에 다녀와도 쓴 내용이 남는다.
  await button(page, '전화 도움').click()
  await button(page, '이전').click()
  await expect(page.getByLabel('이름')).toHaveValue('박말순')
  await expect(page.getByLabel('휴대폰')).toHaveValue('010-1234-5678')

  await registerByPhone(page)
  await button(page, '나중에 하기').click()
  expect((await readSaved(page)) as unknown).toMatchObject({ senior: { name: '박말순', phone: '010-1234-5678' } })

  await reopen(page)
  await goToZones(page, '한 명')
  await pickSeats(page, '나', '1열 1번')
  await pay(page)
  await expectText(page, '박말순 님 (본인)')
  await expect(page.locator('main')).not.toContainText('김순자')
  expect(sent.filter((s) => /박말순|1234-?5678/.test(decodeURIComponent(s)))).toEqual([])
})

test('이름이 비었거나 전화번호가 모자라면 등록하지 않고 알려준다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await openHome(page, null)
  await button(page, '표 예매하기').click()
  const verify = button(page, '휴대폰 본인인증 하기')
  await page.getByLabel('이름').fill('  ')
  await verify.click()
  await expect(page.getByRole('alert').filter({ hasText: '이름을 써 주세요' })).toBeVisible()
  await expect(page.getByLabel('이름')).toBeFocused()

  await page.getByLabel('이름').fill('박말순')
  await page.getByLabel('휴대폰').fill('010-12')
  await verify.click()
  await expect(page.getByRole('alert').filter({ hasText: '끝까지 써 주세요' })).toBeVisible()
  await expect(page.getByLabel('휴대폰')).toBeFocused()
  await expectReadable(page)
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map((v) => v.id)).toEqual([])
})

test('이름을 지운 채 매표소에서 등록하면 예시 이름을 쓴다', async ({ page }) => {
  await openHome(page, null)
  await button(page, '표 예매하기').click()
  await page.getByLabel('이름').fill('')
  await button(page, '매표소 안내 보기').click()
  await button(page, '매표소에서 등록을 마친').click()
  await button(page, '나중에 하기').click()
  expect((await readSaved(page)) as unknown).toMatchObject({ senior: { name: '김순자' } })
})

test('가족이 대신 신청할 때 쓴 긴 이름도 화면에서 잘리지 않는다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await openHome(page, null)
  await button(page, '표 예매하기').click()
  await button(page, '가족이 대신 신청하기').click()
  const name = '가나다라마바사아자차카타파하가나다라마바'
  await page.getByLabel('이름').fill(name)
  await page.getByLabel('전화번호').fill('0511234567')
  await button(page, '내 휴대폰으로 본인인증').click()
  await expectText(page, name, '051-123-4567')
  await expectReadable(page)
  await button(page, '부모님이 동의한 장면').click()
  await button(page, '경기 고르러 가기').click()
  await expect(heading(page, '어느 경기')).toBeVisible()
  await expect(page.getByText(`${name} 님 대신 예매 중`)).toBeVisible()
  await expectReadable(page)
  await button(page, '이 경기 고르기').click()
  await button(page, /한 명/).click()
  await pickSeats(page, '나', '1열 1번')
  await expectReadable(page)
  await page.getByRole('radio', { name }).check()
  await pay(page)
  await expectText(page, `${name} 님 (본인)`)
  await expectReadable(page)
  await button(page, '내 표 보기').click()
  await ticketRow(page).click()
  await expectReadable(page)
})
