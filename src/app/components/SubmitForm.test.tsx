// SubmitForm 모달의 등록 성공/실패 동작을 검증하는 테스트
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SubmitForm from '@/app/components/SubmitForm'
import { submitVideo } from '@/app/actions'

vi.mock('@/app/actions', () => ({ submitVideo: vi.fn() }))
const refresh = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }))

describe('SubmitForm', () => {
  beforeEach(() => vi.clearAllMocks())

  it('등록 성공 시 액션을 호출하고 새로고침한다', async () => {
    vi.mocked(submitVideo).mockResolvedValue({ ok: true })
    render(<SubmitForm />)

    await userEvent.click(screen.getByRole('button', { name: '영상 등록' }))
    await userEvent.type(screen.getByLabelText('유튜브 링크'), 'https://youtu.be/dQw4w9WgXcQ')
    await userEvent.click(screen.getByRole('button', { name: '등록' }))

    expect(submitVideo).toHaveBeenCalledWith('https://youtu.be/dQw4w9WgXcQ')
    expect(refresh).toHaveBeenCalled()
  })

  it('실패 시 에러 메시지를 보여준다', async () => {
    vi.mocked(submitVideo).mockResolvedValue({ ok: false, error: '유효한 유튜브 링크가 아닙니다.' })
    render(<SubmitForm />)

    await userEvent.click(screen.getByRole('button', { name: '영상 등록' }))
    await userEvent.type(screen.getByLabelText('유튜브 링크'), 'bad')
    await userEvent.click(screen.getByRole('button', { name: '등록' }))

    expect(screen.getByRole('alert')).toHaveTextContent('유효한 유튜브 링크가 아닙니다.')
    expect(refresh).not.toHaveBeenCalled()
  })

  it('액션이 예외를 던지면 오류 메시지를 보여주고 버튼을 다시 활성화한다', async () => {
    vi.mocked(submitVideo).mockRejectedValue(new Error('network'))
    render(<SubmitForm />)

    await userEvent.click(screen.getByRole('button', { name: '영상 등록' }))
    await userEvent.type(screen.getByLabelText('유튜브 링크'), 'https://youtu.be/dQw4w9WgXcQ')
    await userEvent.click(screen.getByRole('button', { name: '등록' }))

    expect(screen.getByRole('alert')).toHaveTextContent('등록 처리 중 오류가 발생했습니다.')
    expect(screen.getByRole('button', { name: '등록' })).toBeEnabled()
    expect(refresh).not.toHaveBeenCalled()
  })
})
