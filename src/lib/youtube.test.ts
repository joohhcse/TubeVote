// 유튜브 URL 파싱과 oEmbed 조회 유틸을 검증하는 테스트
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { extractYoutubeId, fetchVideoMeta } from '@/lib/youtube'

describe('extractYoutubeId', () => {
  it.each([
    ['https://www.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://youtu.be/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://www.youtube.com/shorts/dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
    ['https://youtube.com/watch?v=dQw4w9WgXcQ&t=10s', 'dQw4w9WgXcQ'],
    ['https://m.youtube.com/watch?v=dQw4w9WgXcQ', 'dQw4w9WgXcQ'],
  ])('%s → %s', (url, id) => {
    expect(extractYoutubeId(url)).toBe(id)
  })

  it.each([
    ['https://example.com/watch?v=dQw4w9WgXcQ'],
    ['not a url'],
    ['https://youtu.be/short'],
    ['https://www.youtube.com/watch'],
  ])('잘못된 입력 %s → null', (url) => {
    expect(extractYoutubeId(url)).toBeNull()
  })
})

describe('fetchVideoMeta', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('200이면 제목과 썸네일을 파싱한다', async () => {
    vi.stubGlobal('fetch', vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ title: 'T', thumbnail_url: 'http://t/x.jpg' }),
      }),
    ))
    const meta = await fetchVideoMeta('https://youtu.be/dQw4w9WgXcQ')
    expect(meta).toEqual({ title: 'T', thumbnailUrl: 'http://t/x.jpg' })
  })

  it('404면 null을 반환한다', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: false })))
    expect(await fetchVideoMeta('https://youtu.be/xxxxxxxxxxx')).toBeNull()
  })
})
