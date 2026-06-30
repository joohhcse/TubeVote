// 게시판에서 사용하는 공유 도메인 타입
export interface VideoWithScore {
  id: string
  youtube_id: string
  url: string
  title: string
  thumbnail_url: string
  created_at: string
  up_count: number
  down_count: number
  score: number
}
