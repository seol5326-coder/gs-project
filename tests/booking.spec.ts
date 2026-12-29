import {
  DAUGHTER, button, enterHome, expect, expectText, goToZones, heading, openHome, patchExampleData, pay, pickSeats,
  readSaved, registerByPhone, reopen, seat, test,
} from './helpers'

test('본인인증 등록부터 2명 예매, 새로고침, 표 받기, 취소까지', async ({ page }) => {
  await openHome(page, null)
  await button(page, '표 예매하기').click()
  await registerByPhone(page)
  await button(page, '나중에 하기').click()
  await button(page, '이 경기 고르기').click()
  await button(page, /두 명/).click()
  await pickSeats(page, '나', '1열 1번', '1열 5번')
  await pay(page)
  await expectText(page, '나구역 1열 1번, 1열 5번', '15,000원', '6월 13일 (토) 오후 5시부터')

  await reopen(page)
  await button(page, '내 표 보기').click()
  await button(page, /6월 14일/).click()
  await button(page, '24시간 전으로 가기').click()
  await button(page, '표 받기', true).click()
  await expect(heading(page, '입장권')).toBeVisible()

  await button(page, '예매 취소').click()
  await button(page, '예매 취소하기').click()
  await button(page, '처음으로 가기').click()
  expect((await readSaved(page)).tickets).toEqual([])
  await button(page, '표 예매하기').click()
  await expectText(page, '남은 자리 37석')
})

test('경기마다 정보와 상태를 보여준다 (B-1, B-2)', async ({ page }) => {
  await openHome(page)
  await button(page, '표 예매하기').click()
  await expectText(
    page, '6월 13일 (토)', '6월 14일 (일)', '6월 27일 (토)', '오후 5시 · 롯데 대 두산', '롯데 대 한화',
    '남은 자리 37석', '아직 안 열렸어요. 6월 13일 (토) 오후 2시에 열려요',
  )
  await button(page, '모두 팔렸어요').click()
  await button(page, '다른 경기 보기').click()
  await expect(heading(page, '어느 경기')).toBeVisible()
})

test('고른 자리를 다시 누르면 풀린다 (B-5)', async ({ page }) => {
  await openHome(page)
  await goToZones(page, '두 명')
  await button(page, /나구역/).click()
  const next = button(page, '이 자리로 할게요')
  await seat(page, '1열 1번').click()
  await expect(next).toBeDisabled()
  await seat(page, '1열 5번').click()
  await expect(next).toBeEnabled()

  await seat(page, '2열 2번').click()
  await button(page, '확인', true).click()
  await expect(seat(page, '2열 2번')).toHaveAttribute('aria-pressed', 'false')

  await seat(page, '1열 5번').click()
  await expect(seat(page, '1열 5번')).toHaveAttribute('aria-pressed', 'false')
  await expect(next).toBeDisabled()
  await seat(page, '1열 1번').click()
  await expectText(page, '자리를 2개 더 골라 주세요')

  await seat(page, '1열 2번').click()
  await button(page, '다른 자리 보기').click()
  await expectText(page, '자리를 2개 더 골라 주세요')
})

test('결제 전에 내용을 확인하고, 이전으로 가도 자리가 남는다 (B-6)', async ({ page }) => {
  await openHome(page, { family: [DAUGHTER] })
  await goToZones(page, '두 명')
  await pickSeats(page, '나', '2열 2번', '3열 2번')
  await expectText(
    page, '6월 14일 (일) 오후 5시 롯데 대 두산', '나구역 2열 2번, 3열 2번', '시니어 표 1장, 동반 가족 표 1장',
    '15,000원', '김순자 님 (본인)', '딸 김지은 님',
  )
  await button(page, '이전').click()
  await expect(seat(page, '3열 2번')).toHaveAttribute('aria-pressed', 'true')
})

test('자리가 모자란 구역은 누를 수 없다 (B-4)', async ({ page }) => {
  const checkPatched = await patchExampleData(
    page, /(["'`])1-2\1,(["'`])3-4\2,(["'`])4-1\3,(["'`])6-5\4,(["'`])8-3\5,(["'`])9-1\6,(["'`])11-4\7/, '"1-2"',
  )
  await openHome(page)
  checkPatched()
  await goToZones(page, '두 명')
  await expect(button(page, /다구역/)).toBeDisabled()
  await expect(button(page, /다구역/)).toContainText('자리가 모자라요')
})

test('앱 판매가 끝난 경기는 매표소 안내로 간다', async ({ page }) => {
  const checkPatched = await patchExampleData(page, /status:(["'`])upcoming\1/, 'status:"closed"')
  await openHome(page)
  checkPatched()
  await button(page, '표 예매하기').click()
  await button(page, '앱 판매가 끝났어요').click()
  await expect(heading(page, '매표소 안내')).toBeVisible()
})

test('가족이 예매하는 동안 누구 대신인지 계속 보인다 (B-8)', async ({ page }) => {
  await openHome(page, { family: [DAUGHTER], viewMode: 'family' })
  const banner = page.getByText('김순자 님 대신 예매 중', { exact: true })
  await expect(banner).toBeVisible()
  await button(page, '표 예매하기').click()
  await expect(banner).toBeVisible()
  await button(page, '이 경기 고르기').click()
  await expect(banner).toBeVisible()
  await button(page, /한 명/).click()
  await expect(banner).toBeVisible()
  await pickSeats(page, '가', '1열 3번')
  await expect(banner).toBeVisible()
  await pay(page)
  await expect(banner).toBeVisible()
})

for (const path of ['내 표 보기', '매표소 등록'] as const) {
  test(`등록된 가족이 없으면 가족으로 예매할 수 없다: ${path} (B-7)`, async ({ page }) => {
    if (path === '내 표 보기') {
      await openHome(page, { viewMode: 'family' })
      await button(page, '내 표 보기').click()
      await button(page, '표 예매하기').click()
    } else {
      await openHome(page, { viewMode: 'family', registration: 'none' })
      await button(page, '매표소 안내').click()
      await button(page, '매표소에서 등록을 마친').click()
      await button(page, '나중에 하기').click()
    }
    await expectText(page, '대신 예매하려면 먼저 가족을 등록해 주세요')
    await expect(button(page, '표 예매하기')).toHaveCount(0)
  })
}

test('브라우저에 저장할 수 없어도 예매를 끝낸다 (S-5)', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('denied', 'SecurityError')
      },
    }),
  )
  await page.goto('/')
  await enterHome(page)
  await button(page, '표 예매하기').click()
  await registerByPhone(page)
  await button(page, '나중에 하기').click()
  await button(page, '이 경기 고르기').click()
  await button(page, /한 명/).click()
  await pickSeats(page, '가', '1열 3번')
  await pay(page)
})

test('탭 아이콘이 연결되어 있다', async ({ page }) => {
  await page.goto('/')
  for (const rel of ['icon', 'apple-touch-icon']) {
    const href = await page.locator(`link[rel="${rel}"]`).first().getAttribute('href')
    expect((await page.request.get(href ?? '/없음')).status()).toBe(200)
  }
})
