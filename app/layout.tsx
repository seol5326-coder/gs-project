import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Noto_Sans_KR, VT323 } from 'next/font/google'
import './globals.css'

const notoSansKr = Noto_Sans_KR({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
  variable: '--font-noto-kr',
})

const vt323 = VT323({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-ascii',
})

export const metadata: Metadata = {
  title: '시니어 예매 모드 | 사직 홈경기 시제품',
  description:
    '롯데 자이언츠 팬을 위한 시니어 예매 모드 모바일 화면 시제품 (대학 과제용, 공식 서비스 아님)',
  generator: 'v0.app',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // 자판이 올라오면 화면 높이를 줄여, 본문을 끝까지 넘겨볼 수 있게 한다.
  interactiveWidget: 'resizes-content',
  colorScheme: 'light',
  themeColor: '#0B2147',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko" className={`bg-primary ${notoSansKr.variable} ${vt323.variable}`}>
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
