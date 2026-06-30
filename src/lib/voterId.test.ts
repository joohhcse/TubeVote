// 브라우저 익명 투표자 ID 유틸의 동작을 검증하는 테스트
import { describe, it, expect, beforeEach } from 'vitest'
import { getVoterId } from '@/lib/voterId'

describe('getVoterId', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('처음 호출 시 ID를 생성해 저장한다', () => {
    const id = getVoterId()
    expect(id).toBeTruthy()
    expect(localStorage.getItem('tubevote_voter_id')).toBe(id)
  })

  it('두 번째 호출은 같은 ID를 반환한다', () => {
    const first = getVoterId()
    const second = getVoterId()
    expect(second).toBe(first)
  })
})
