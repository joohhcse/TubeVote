'use client'
// 영상 한 줄의 추천/비추천 버튼과 낙관적 점수 표시 컴포넌트
import { useState } from 'react'
import { castVote } from '@/app/actions'
import { getVoterId } from '@/lib/voterId'

interface Props {
  videoId: string
  up: number
  down: number
  score: number
}

export default function VoteButtons({ videoId, up, down, score }: Props) {
  const [counts, setCounts] = useState({ up, down, score })
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState(false)

  async function vote(value: 1 | -1) {
    if (pending) return
    setPending(true)
    setMessage('')
    const prev = counts
    setCounts(
      value === 1
        ? { up: prev.up + 1, down: prev.down, score: prev.score + 1 }
        : { up: prev.up, down: prev.down + 1, score: prev.score - 1 },
    )

    try {
      const result = await castVote(videoId, value, getVoterId())
      if (!result.ok) {
        setCounts(prev)
        setMessage(result.error)
      }
    } catch {
      setCounts(prev)
      setMessage('투표 처리 중 오류가 발생했습니다.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-1 text-sm">
      <div className="flex gap-2">
        <button
          aria-label="추천"
          onClick={() => vote(1)}
          disabled={pending}
          className="rounded px-2 py-1 hover:bg-gray-100 disabled:opacity-50"
        >
          ▲ {counts.up}
        </button>
        <button
          aria-label="비추천"
          onClick={() => vote(-1)}
          disabled={pending}
          className="rounded px-2 py-1 hover:bg-gray-100 disabled:opacity-50"
        >
          ▼ {counts.down}
        </button>
      </div>
      <span data-testid="score" className="font-semibold">
        순점수 {counts.score}
      </span>
      {message && (
        <span role="alert" className="text-red-500">
          {message}
        </span>
      )}
    </div>
  )
}
