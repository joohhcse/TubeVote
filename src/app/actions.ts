'use server'
// 영상 등록과 투표를 처리하는 Server Action 모음
import { revalidatePath } from 'next/cache'
import { createServerClient } from '@/lib/supabase'
import { extractYoutubeId, fetchVideoMeta } from '@/lib/youtube'

export type ActionResult = { ok: true } | { ok: false; error: string }

export async function submitVideo(url: string): Promise<ActionResult> {
  const youtubeId = extractYoutubeId(url)
  if (!youtubeId) {
    return { ok: false, error: '유효한 유튜브 링크가 아닙니다.' }
  }

  const meta = await fetchVideoMeta(url)
  if (!meta) {
    return { ok: false, error: '영상 정보를 가져오지 못했습니다. 다시 시도해주세요.' }
  }

  const supabase = createServerClient()
  const { error } = await supabase.from('videos').insert({
    youtube_id: youtubeId,
    url,
    title: meta.title,
    thumbnail_url: meta.thumbnailUrl,
  })
  if (error) {
    return { ok: false, error: '등록에 실패했습니다. 다시 시도해주세요.' }
  }

  revalidatePath('/')
  return { ok: true }
}

export async function castVote(
  videoId: string,
  value: 1 | -1,
  voterId: string,
): Promise<ActionResult> {
  if (value !== 1 && value !== -1) {
    return { ok: false, error: '잘못된 투표 값입니다.' }
  }
  if (!voterId) {
    return { ok: false, error: '투표자 식별에 실패했습니다.' }
  }

  const supabase = createServerClient()
  const { error } = await supabase
    .from('votes')
    .insert({ video_id: videoId, voter_id: voterId, value })
  if (error) {
    if ((error as { code?: string }).code === '23505') {
      return { ok: false, error: '이미 투표한 영상입니다.' }
    }
    return { ok: false, error: '투표에 실패했습니다.' }
  }

  revalidatePath('/')
  return { ok: true }
}
