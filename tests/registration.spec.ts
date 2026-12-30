import {
  DAUGHTER, ONE_TICKET, SON, button, expect, expectText, heading, openHome, pay, pickSeats, readSaved,
  registerByPhone, reopen, test, viewAs,
} from './helpers'

test('가족은 2명까지 등록하고, 등록은 한 번만 한다 (R-1, R-7)', async ({ page }) => {
  await openHome(page, null)
  await button(page, '표 예매하기').click()
  await registerByPhone(page)
  await button(page, '이 가족 등록하기').click()
  await button(page, '한 명 더 등록').click()
  await expectText(page, '(1/2명)')
  await button(page, '이 가족 등록하기').click()
  await expect(button(page, '한 명 더 등록')).toHaveCount(0)
  await page.getByRole('dialog').getByRole('button', { name: '다 했어요' }).click()
  await expect(heading(page, '어느 경기')).toBeVisible()

  await button(page, '처음으로').click()
  await button(page, '가족 등록').click()
  await expectText(page, '가족 2명을 모두 등록했어요')
  await expect(button(page, '이 가족 등록하기')).toHaveCount(0)

  await reopen(page)
  await button(page, '표 예매하기').click()
  await expect(heading(page, '어느 경기')).toBeVisible()
})

test('매표소에서 등록한 뒤 예매한다 (R-2)', async ({ page }) => {
  await openHome(page, null)
  await button(page, '표 예매하기').click()
  await button(page, '매표소 안내 보기').click()
  await button(page, '매표소에서 등록을 마친').click()
  await button(page, '나중에 하기').click()
  await button(page, '이 경기 고르기').click()
  await button(page, /한 명/).click()
  await pickSeats(page, '라', '2열 3번')
  await pay(page)
})

test('가족이 대신 신청하면 동의한 뒤에만 예매할 수 있다 (R-3~R-6)', async ({ page }) => {
  await openHome(page, null)
  await button(page, '표 예매하기').click()
  await button(page, '가족이 대신 신청하기').click()
  await expect(page.getByLabel('이름')).toHaveValue('김순자')
  await expect(page.getByLabel('전화번호')).toHaveValue('010-0000-0000')
  await expectText(page, '1956년 3월 1일', '2명까지')
  await button(page, '내 휴대폰으로 본인인증').click()
  await expectText(page, '김순자', '010-0000-0000')

  const waiting = '동의를 기다리고 있어요'
  await expectText(page, waiting)
  for (const entry of ['표 예매하기', '가족 등록']) {
    await button(page, '처음으로').click()
    await button(page, entry).click()
    await expectText(page, waiting)
  }
  await button(page, '처음으로').click()
  await button(page, '내 표 보기').click()
  await button(page, '표 예매하기').click()
  await expectText(page, waiting)

  await reopen(page)
  await viewAs(page, '가족')
  await expectText(page, waiting)
  await expect(button(page, '표 예매하기')).toHaveCount(0)
  await button(page, '신청한 내용 보기').click()

  await button(page, '부모님이 동의한 장면').click()
  await button(page, '경기 고르러 가기').click()
  await expect(page.getByText('김순자 님 대신 예매 중', { exact: true })).toBeVisible()
  const saved = await readSaved(page)
  expect(saved.registration).toBe('done')
  expect(saved.family).toEqual([DAUGHTER])
  await button(page, '이 경기 고르기').click()
  await button(page, /한 명/).click()
  await pickSeats(page, '가', '1열 3번')
  await pay(page)
})

test('등록 전에 가족 등록을 누르면 시니어 등록부터 한다 (R-8)', async ({ page }) => {
  await openHome(page, null)
  await button(page, '가족 등록').click()
  await expect(heading(page, '시니어 등록')).toBeVisible()
  await registerByPhone(page)
  await button(page, '나중에 하기').click()
  await expect(button(page, '매표소 안내')).toBeVisible()
})

test('가족을 지우면 그 가족이 받을 표는 본인에게 돌아온다 (R-9)', async ({ page }) => {
  await openHome(page, {
    family: [DAUGHTER, SON],
    viewMode: 'family',
    tickets: [{ ...ONE_TICKET, recipientId: 'daughter' }],
    ticketSerial: 2,
  })
  await button(page, '가족 등록').click()
  await button(page, '지우기 딸 김지은').click()
  await expectText(page, '(1/2명)')
  expect((await readSaved(page)).tickets).toEqual([ONE_TICKET])
  await button(page, '지우기 아들 김민수').click()
  await expect(page.getByText('대신 예매 중')).toHaveCount(0)
  await button(page, '이 가족 등록하기').click()
  await expect(page.getByText('딸 김지은 님을 등록했어요')).toBeVisible()
})
