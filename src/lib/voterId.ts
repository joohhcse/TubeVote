'use client'
// 브라우저별 익명 투표자 ID를 localStorage에 보관하는 유틸
const KEY = 'tubevote_voter_id'

export function getVoterId(): string {
  let id = localStorage.getItem(KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(KEY, id)
  }
  return id
}
