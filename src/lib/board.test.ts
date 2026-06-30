// 게시판 페이지 조회 함수의 정렬/페이지네이션 동작을 검증하는 테스트
import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/lib/supabase', () => ({ createServerClient: vi.fn() }))

import { createServerClient } from '@/lib/supabase'
import { getVideosPage } from '@/lib/board'

function buildClient(result: { data: unknown[]; count: number }) {
  const q: Record<string, ReturnType<typeof vi.fn>> = {}
  q.select = vi.fn(() => q)
  q.order = vi.fn(() => q)
  q.range = vi.fn(() => Promise.resolve({ ...result, error: null }))
  const client = { from: vi.fn(() => q) }
  return { client, q }
}

describe('getVideosPage', () => {
  beforeEach(() => vi.clearAllMocks())

  it('count로 totalPages를 계산하고 올바른 range/정렬을 호출한다', async () => {
    const { client, q } = buildClient({ data: [], count: 25 })
    vi.mocked(createServerClient).mockReturnValue(client as never)

    const res = await getVideosPage(2)

    expect(res.totalPages).toBe(3) // ceil(25 / 10)
    expect(res.videos).toEqual([])
    expect(client.from).toHaveBeenCalledWith('video_scores')
    expect(q.order).toHaveBeenCalledWith('score', { ascending: false })
    expect(q.order).toHaveBeenCalledWith('created_at', { ascending: false })
    expect(q.range).toHaveBeenCalledWith(10, 19) // 2페이지
  })
})
