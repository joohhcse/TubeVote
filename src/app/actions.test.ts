// 영상 등록과 투표 Server Action의 동작을 검증하는 테스트
import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/lib/youtube', () => ({
  extractYoutubeId: vi.fn(),
  fetchVideoMeta: vi.fn(),
}))
vi.mock('@/lib/supabase', () => ({ createServerClient: vi.fn() }))

import { submitVideo, castVote } from '@/app/actions'
import { extractYoutubeId, fetchVideoMeta } from '@/lib/youtube'
import { createServerClient } from '@/lib/supabase'

function clientWithInsert(result: { error: unknown }) {
  const insert = vi.fn(() => Promise.resolve(result))
  const client = { from: vi.fn(() => ({ insert })) }
  return { client, insert }
}

describe('submitVideo', () => {
  beforeEach(() => vi.clearAllMocks())

  it('잘못된 링크면 에러를 반환한다', async () => {
    vi.mocked(extractYoutubeId).mockReturnValue(null)
    const res = await submitVideo('bad')
    expect(res).toEqual({ ok: false, error: '유효한 유튜브 링크가 아닙니다.' })
  })

  it('oEmbed 실패면 에러를 반환한다', async () => {
    vi.mocked(extractYoutubeId).mockReturnValue('abcdefghijk')
    vi.mocked(fetchVideoMeta).mockResolvedValue(null)
    const res = await submitVideo('https://youtu.be/abcdefghijk')
    expect(res).toEqual({ ok: false, error: '영상 정보를 가져오지 못했습니다. 다시 시도해주세요.' })
  })

  it('정상이면 insert 후 ok를 반환한다', async () => {
    vi.mocked(extractYoutubeId).mockReturnValue('abcdefghijk')
    vi.mocked(fetchVideoMeta).mockResolvedValue({ title: 'T', thumbnailUrl: 'http://t/x.jpg' })
    const { client, insert } = clientWithInsert({ error: null })
    vi.mocked(createServerClient).mockReturnValue(client as never)
    const res = await submitVideo('https://youtu.be/abcdefghijk')
    expect(res).toEqual({ ok: true })
    expect(insert).toHaveBeenCalledWith({
      youtube_id: 'abcdefghijk',
      url: 'https://youtu.be/abcdefghijk',
      title: 'T',
      thumbnail_url: 'http://t/x.jpg',
    })
  })

  it('DB insert 오류면 등록 실패 에러를 반환한다', async () => {
    vi.mocked(extractYoutubeId).mockReturnValue('abcdefghijk')
    vi.mocked(fetchVideoMeta).mockResolvedValue({ title: 'T', thumbnailUrl: 'http://t/x.jpg' })
    const { client } = clientWithInsert({ error: { message: 'db down' } })
    vi.mocked(createServerClient).mockReturnValue(client as never)
    const res = await submitVideo('https://youtu.be/abcdefghijk')
    expect(res).toEqual({ ok: false, error: '등록에 실패했습니다. 다시 시도해주세요.' })
  })
})

describe('castVote', () => {
  beforeEach(() => vi.clearAllMocks())

  it('잘못된 투표 값이면 에러', async () => {
    const res = await castVote('v1', 2 as 1, 'voter-1')
    expect(res).toEqual({ ok: false, error: '잘못된 투표 값입니다.' })
  })

  it('정상 투표면 올바른 페이로드로 insert 후 ok를 반환한다', async () => {
    const { client, insert } = clientWithInsert({ error: null })
    vi.mocked(createServerClient).mockReturnValue(client as never)
    const res = await castVote('v1', 1, 'voter-1')
    expect(res).toEqual({ ok: true })
    expect(insert).toHaveBeenCalledWith({ video_id: 'v1', voter_id: 'voter-1', value: 1 })
  })

  it('중복(23505)이면 이미 투표 메시지', async () => {
    const { client } = clientWithInsert({ error: { code: '23505' } })
    vi.mocked(createServerClient).mockReturnValue(client as never)
    const res = await castVote('v1', 1, 'voter-1')
    expect(res).toEqual({ ok: false, error: '이미 투표한 영상입니다.' })
  })
})
