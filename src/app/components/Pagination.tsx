// 게시판 페이지 이동 링크를 렌더링하는 컴포넌트
import Link from 'next/link'

export default function Pagination({
  page,
  totalPages,
}: {
  page: number
  totalPages: number
}) {
  const hasPrev = page > 1
  const hasNext = page < totalPages

  return (
    <nav className="flex items-center justify-center gap-4 py-4">
      {hasPrev ? (
        <Link href={`/?page=${page - 1}`} className="hover:underline">
          ◀ 이전
        </Link>
      ) : (
        <span aria-disabled className="text-gray-300">
          ◀ 이전
        </span>
      )}
      <span className="text-sm text-gray-600">
        {page} / {totalPages}
      </span>
      {hasNext ? (
        <Link href={`/?page=${page + 1}`} className="hover:underline">
          다음 ▶
        </Link>
      ) : (
        <span aria-disabled className="text-gray-300">
          다음 ▶
        </span>
      )}
    </nav>
  )
}
