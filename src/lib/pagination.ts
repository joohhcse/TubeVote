// 게시판 페이지네이션 계산을 담당하는 순수 함수 모음
export const PAGE_SIZE = 10

export function getRange(page: number): { from: number; to: number } {
  const p = Math.max(1, Math.floor(page))
  const from = (p - 1) * PAGE_SIZE
  return { from, to: from + PAGE_SIZE - 1 }
}

export function getTotalPages(totalCount: number): number {
  return Math.max(1, Math.ceil(totalCount / PAGE_SIZE))
}
