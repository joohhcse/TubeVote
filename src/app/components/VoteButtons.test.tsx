// VoteButtons 컴포넌트의 낙관적 투표 동작을 검증하는 테스트
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import VoteButtons from '@/app/components/VoteButtons'
import { castVote } from '@/app/actions'

vi.mock('@/app/actions', () => ({ castVote: vi.fn() }))
vi.mock('@/lib/voterId', () => ({ getVoterId: () => 'voter-1' }))

describe('VoteButtons', () => {
  beforeEach(() => vi.clearAllMocks())

  it('추천 시 점수를 낙관적으로 올리고 액션을 호출한다', async () => {
    vi.mocked(castVote).mockResolvedValue({ ok: true })
    render(<VoteButtons videoId="v1" up={2} down={1} score={1} />)

    await userEvent.click(screen.getByRole('button', { name: '추천' }))

    expect(screen.getByTestId('score')).toHaveTextContent('순점수 2')
    expect(screen.getByRole('button', { name: '추천' })).toHaveTextContent('▲ 3')
    expect(castVote).toHaveBeenCalledWith('v1', 1, 'voter-1')
  })

  it('중복 투표면 추천 수와 점수를 모두 롤백하고 메시지를 보여준다', async () => {
    vi.mocked(castVote).mockResolvedValue({ ok: false, error: '이미 투표한 영상입니다.' })
    render(<VoteButtons videoId="v1" up={2} down={1} score={1} />)

    await userEvent.click(screen.getByRole('button', { name: '추천' }))

    expect(screen.getByTestId('score')).toHaveTextContent('순점수 1')
    expect(screen.getByRole('button', { name: '추천' })).toHaveTextContent('▲ 2')
    expect(screen.getByRole('alert')).toHaveTextContent('이미 투표한 영상입니다.')
  })

  it('투표가 진행 중이면 추가 클릭을 무시한다', async () => {
    let resolveVote: (v: { ok: true }) => void = () => {}
    vi.mocked(castVote).mockReturnValue(
      new Promise((resolve) => {
        resolveVote = resolve
      }),
    )
    render(<VoteButtons videoId="v1" up={2} down={1} score={1} />)
    const button = screen.getByRole('button', { name: '추천' })

    await userEvent.click(button)
    await userEvent.click(button)

    expect(castVote).toHaveBeenCalledTimes(1)
    resolveVote({ ok: true })
  })
})
