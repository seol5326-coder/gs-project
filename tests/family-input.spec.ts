import AxeBuilder from '@axe-core/playwright'
import {
  button, expect, expectReadable, expectText, goToZones, openHome, pay, pickSeats, readSaved, reopen, test, ticketRow, viewAs,
} from './helpers'

test('가족의 이름과 전화번호를 직접 써서 2명까지 등록하고, 표에도 그 이름이 나온다', async ({ page }) => {
  const sent: string[] = []
  page.on('request', (r) => sent.push(`${r.url()} ${r.postData() ?? ''}`))
  await openHome(page)
  await button(page, '가족 등록').click()
  await page.getByLabel('이름').click()
  await page.keyboard.type('이영희')
  await page.getByLabel('휴대폰').fill('01012345678')

  // 도움에 다녀와도 쓴 내용이 남는다.
  await button(page, '전화 도움').click()
  await button(page, '이전').click()
  await expect(page.getByLabel('이름')).toHaveValue('이영희')
  await expect(page.getByLabel('휴대폰')).toHaveValue('010-1234-5678')
  await button(page, '이 가족 등록하기').click()
  await expect(page.getByText('딸 이영희 님을 등록했어요')).toBeVisible()

  // 다음 가족의 칸에는 앞에서 쓴 내용이 남지 않는다.
  await button(page, '한 명 더 등록').click()
  await expect(page.getByLabel('이름')).toHaveValue('김민수')
  await button(page, '이 가족 등록하기').click()
  await page.getByRole('dialog').getByRole('button', { name: '다 했어요' }).click()
  expect((await readSaved(page)).family).toEqual([
    { id: 'daughter', relation: '딸', name: '이영희', phone: '010-1234-5678' },
    { id: 'son', relation: '아들', name: '김민수', phone: '010-0000-0002' },
  ])

  await reopen(page)
  await viewAs(page, '가족')
  await goToZones(page, '한 명')
  await pickSeats(page, '나', '1열 1번')
  await page.getByRole('radio', { name: '이영희' }).check()
  await pay(page)
  await expectText(page, '딸 이영희 님')
  expect(sent.filter((s) => /이영희|1234-?5678/.test(decodeURIComponent(s)))).toEqual([])
})

test('가족의 이름이나 전화번호가 모자라면 등록하지 않고 알려준다', async ({ page }) => {
  await openHome(page)
  await button(page, '가족 등록').click()
  await page.getByLabel('이름').fill('')
  await button(page, '이 가족 등록하기').click()
  await expect(page.getByRole('alert').filter({ hasText: '이름을 써 주세요' })).toBeVisible()
  await page.getByLabel('이름').fill('이영희')
  await page.getByLabel('휴대폰').fill('010')
  await button(page, '이 가족 등록하기').click()
  await expect(page.getByRole('alert').filter({ hasText: '끝까지 써 주세요' })).toBeVisible()
  await expect(page.getByLabel('휴대폰')).toBeFocused()
  expect((await readSaved(page)).family).toEqual([])
})

test('가족의 관계를 여섯 가지 중에서 고르고, 고른 관계가 표까지 이어진다', async ({ page }) => {
  await openHome(page)
  await button(page, '가족 등록').click()
  for (const relation of ['딸', '아들', '사위', '며느리', '손자', '손녀']) {
    await page.getByRole('radio', { name: relation, exact: true }).check()
  }
  await expect(page.getByRole('radio')).toHaveCount(6)
  await page.getByLabel('이름').fill('최하늘')
  const { violations } = await new AxeBuilder({ page }).analyze()
  expect(violations.map((v) => v.id)).toEqual([])
  await button(page, '이 가족 등록하기').click()
  await expect(page.getByText('손녀 최하늘 님을 등록했어요')).toBeVisible()

  // 두 번째 가족은 예시(아들)에서 시작하고, 예시 이름을 둔 채 관계만 바꿀 수도 있다.
  await button(page, '한 명 더 등록').click()
  await expect(page.getByRole('radio', { name: '아들', exact: true })).toBeChecked()
  await page.getByRole('radio', { name: '사위' }).check()
  await button(page, '이 가족 등록하기').click()
  await page.getByRole('dialog').getByRole('button', { name: '다 했어요' }).click()

  await reopen(page)
  expect((await readSaved(page)).family).toMatchObject([
    { relation: '손녀', name: '최하늘' },
    { relation: '사위', name: '김민수' },
  ])
  await goToZones(page, '한 명')
  await pickSeats(page, '나', '1열 1번')
  await page.getByRole('radio', { name: '손녀 최하늘 님' }).check()
  await pay(page)
  await expectText(page, '손녀 최하늘 님')
})

test('가족의 긴 이름도 좁은 화면에서 잘리지 않는다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 })
  await openHome(page)
  await button(page, '가족 등록').click()
  const name = '가나다라마바사아자차카타파하가나다라마바'
  await expectReadable(page)
  await page.getByRole('radio', { name: '며느리' }).check()
  await page.getByLabel('이름').fill(name)
  await button(page, '이 가족 등록하기').click()
  await expect(page.getByRole('dialog')).toContainText(name)
  await expectReadable(page)
  await button(page, '한 명 더 등록').click()
  await expectReadable(page)
  await button(page, '다 했어요').click()
  await goToZones(page, '한 명')
  await pickSeats(page, '나', '1열 1번')
  await page.getByRole('radio', { name }).check()
  await expectReadable(page)
  await pay(page)
  await expectReadable(page)
  await button(page, '내 표 보기').click()
  await ticketRow(page).click()
  await button(page, '24시간 전으로 가기').click()
  await expectText(page, name)
  await expectReadable(page)
})
