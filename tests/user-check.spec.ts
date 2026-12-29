import { button, expect, expectReadable, expectText, goToZones, heading, openHome, seat, test, walkThrough } from './helpers'

const HIDDEN = '/?meme=off'

/** 화면과 알림창에 쓰는 짤과 밈 문장. 화면에 새 밈을 넣으면 여기에도 넣는다. */
const MEMES = [
  '마!', '뭐 이리 어렵노', '심더', '하이소', '받으이소', '물어보이소', '기다리이소', '가이소', '딸깍', '이게 끝이라고',
  '주라!', '봄데', '사계절 제철', '고독한 직관가', '효도', '명당', '이제 선생님 좌석', '고르셨습니더', '숨긴다고',
  '직관러', '없는 이야기', '보입시더', '진짜 감동', '챙기면 준비 끝', '텅 비었습니더', '임자 있는', '욕심내면',
  '보내 줄 낍니꺼', '취켓팅', '없어집니더', '58,291', '봉다리',
]

/** 가려진 글자는 innerText에 나오지 않는다. */
const memesIn = async (text: Promise<string>) => {
  const shown = await text
  return MEMES.filter((meme) => shown.includes(meme))
}

test('짤을 가려도 모든 화면을 지나 표를 받을 수 있다 (PRD 3장)', async ({ page }) => {
  test.setTimeout(60_000)
  await walkThrough(
    page,
    async () => {
      await expect(page.locator('[data-meme-hidden]')).toHaveCount(1)
      expect(await memesIn(page.locator('body').innerText())).toEqual([])
      await expectReadable(page)
    },
    HIDDEN,
  )
})

test('짤을 가려도 알림창의 안내는 남는다', async ({ page }) => {
  await openHome(page, { phoneOpen: false }, HIDDEN)
  const dialog = page.getByRole('dialog')
  const expectNotice = async (text: string, close: string) => {
    await expect(dialog).toContainText(text)
    expect(await memesIn(dialog.innerText())).toEqual([])
    await dialog.getByRole('button', { name: close }).click()
  }
  await button(page, '전화 도움').click()
  await expect(dialog.getByText('지금은 전화 상담 시간이 아니에요')).toBeVisible()
  await expectNotice('평일 오전 9시부터 오후 6시까지', '닫기')
  await button(page, '표 예매하기').click()
  await button(page, '모두 팔렸어요').click()
  await expectNotice('앱 표가 모두 팔렸어요', '다른 경기 보기')
  await button(page, '처음으로').click()
  await goToZones(page, '한 명')
  await button(page, /나구역/).click()
  await page.getByRole('button', { name: /, 팔림$/ }).first().click()
  await expectNotice('팔린 자리예요', '다른 자리 보기')
  await seat(page, '1열 1번').click()
  await seat(page, '1열 5번').click()
  await expectNotice('자리를 이미 골랐어요', '확인')
  await expect(heading(page, '어느 자리')).toBeVisible()
})

test('보통 주소에서는 짤이 그대로 보인다', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('마!', { exact: true })).toBeVisible()
  await openHome(page)
  await expectText(page, '오셨능교!')
  await expect(page.locator('[data-meme-hidden]')).toHaveCount(0)
})
