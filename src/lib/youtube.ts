// 유튜브 URL에서 영상 ID를 추출하고 oEmbed로 메타데이터를 가져오는 유틸
export interface VideoMeta {
  title: string
  thumbnailUrl: string
}

function isValidId(id: string | undefined | null): id is string {
  return !!id && /^[A-Za-z0-9_-]{11}$/.test(id)
}

export function extractYoutubeId(url: string): string | null {
  let u: URL
  try {
    u = new URL(url.trim())
  } catch {
    return null
  }
  const host = u.hostname.replace(/^www\./, '')

  if (host === 'youtu.be') {
    const id = u.pathname.slice(1).split('/')[0]
    return isValidId(id) ? id : null
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
    if (u.pathname === '/watch') {
      const id = u.searchParams.get('v')
      return isValidId(id) ? id : null
    }
    const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([^/?]+)/)
    if (m && isValidId(m[1])) return m[1]
  }

  return null
}

export async function fetchVideoMeta(url: string): Promise<VideoMeta | null> {
  const endpoint = `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`
  const res = await fetch(endpoint)
  if (!res.ok) return null
  const data = await res.json()
  if (!data || typeof data.title !== 'string' || typeof data.thumbnail_url !== 'string') {
    return null
  }
  return { title: data.title, thumbnailUrl: data.thumbnail_url }
}
