import type { Metadata } from 'next'
import { Guestbook } from '@/components/guestbook'

export const metadata: Metadata = { title: '방명록 | 시니어 예매 모드 시제품' }

export default function GuestbookPage() {
  return <Guestbook />
}
