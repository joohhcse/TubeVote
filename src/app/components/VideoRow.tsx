// 게시판 한 줄(썸네일 + 제목/링크 + 투표 버튼)을 렌더링하는 서버 컴포넌트
import VoteButtons from '@/app/components/VoteButtons'
import type { VideoWithScore } from '@/types'

export default function VideoRow({ video }: { video: VideoWithScore }) {
  return (
    <li className="flex items-center gap-3 border-b py-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={video.thumbnail_url}
        alt={video.title}
        className="h-16 w-28 flex-none rounded object-cover"
      />
      <div className="min-w-0 flex-1">
        <a
          href={video.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block truncate font-medium hover:underline"
        >
          {video.title}
        </a>
        <span className="block truncate text-sm text-gray-500">{video.url}</span>
      </div>
      <VoteButtons
        videoId={video.id}
        up={video.up_count}
        down={video.down_count}
        score={video.score}
      />
    </li>
  )
}
