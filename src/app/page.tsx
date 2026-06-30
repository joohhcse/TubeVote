// 메인 게시판 페이지: 순점수순 영상 목록을 SSR로 렌더링하는 서버 컴포넌트
import { getVideosPage } from '@/lib/board'
import VideoRow from '@/app/components/VideoRow'
import Pagination from '@/app/components/Pagination'
import SubmitForm from '@/app/components/SubmitForm'

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const { page } = await searchParams
  const current = Math.max(1, parseInt(page ?? '1', 10) || 1)
  const { videos, totalPages } = await getVideosPage(current)

  return (
    <main className="mx-auto max-w-2xl p-4">
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">TubeVote</h1>
        <SubmitForm />
      </header>

      {videos.length === 0 ? (
        <p className="py-16 text-center text-gray-500">첫 영상을 등록해보세요.</p>
      ) : (
        <ul>
          {videos.map((video) => (
            <VideoRow key={video.id} video={video} />
          ))}
        </ul>
      )}

      <Pagination page={current} totalPages={totalPages} />
    </main>
  )
}
