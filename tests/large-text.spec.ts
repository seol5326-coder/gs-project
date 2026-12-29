import { expectReadable, test, walkThrough } from './helpers'

// 브라우저의 기본 글자 크기를 16px에서 24px(150%)로 키운다.
test.use({ launchOptions: { args: ['--blink-settings=defaultFontSize=24'] } })

test('글자를 150%로 키워도 글자와 버튼이 잘리지 않는다', async ({ page }) => {
  await walkThrough(page, expectReadable)
})
