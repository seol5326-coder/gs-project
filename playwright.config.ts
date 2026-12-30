import { defineConfig } from '@playwright/test'

/** BASE_URL을 주면 그 주소(예: 배포된 주소)를, 없으면 새로 빌드한 앱을 점검한다. */
const deployed = process.env.BASE_URL
const local = 'http://localhost:3100'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  reporter: 'list',
  use: {
    baseURL: deployed ?? local,
    // 컴퓨터에 설치된 Chrome을 쓴다. 브라우저를 따로 내려받지 않는다.
    channel: 'chrome',
    viewport: { width: 360, height: 740 },
    locale: 'ko-KR',
    actionTimeout: 10_000,
    screenshot: 'only-on-failure',
  },
  webServer: deployed
    ? undefined
    : {
        command: 'npm run build && npm run start -- -p 3100',
        url: local,
        timeout: 120_000,
        reuseExistingServer: false,
        // 테스트가 실제 AI 사용 한도를 쓰거나 실제 방명록에 글을 남기지 않게 비운다.
        env: { GEMINI_API_KEY: '', DATABASE_URL: '' },
      },
})
