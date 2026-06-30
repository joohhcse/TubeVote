// 앱 전역 레이아웃과 메타데이터를 정의하는 루트 레이아웃
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: 'TubeVote',
  description: '유튜브 영상 추천 게시판',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
