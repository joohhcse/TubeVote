// video_scores 뷰에서 순점수순으로 한 페이지를 조회하는 모듈
import { createServerClient } from '@/lib/supabase'
import { getRange, getTotalPages } from '@/lib/pagination'
import type { VideoWithScore } from '@/types'

export async function getVideosPage(
  page: number,
): Promise<{ videos: VideoWithScore[]; totalPages: number }> {
  const supabase = createServerClient()
  const { from, to } = getRange(page)

  const { data, count, error } = await supabase
    .from('video_scores')
    .select('*', { count: 'exact' })
    .order('score', { ascending: false })
    .order('created_at', { ascending: false })
    .range(from, to)

  if (error) throw error

  return {
    videos: (data ?? []) as VideoWithScore[],
    totalPages: getTotalPages(count ?? 0),
  }
}
