// 페이지네이션 유틸의 range/총 페이지 계산을 검증하는 테스트
import { describe, it, expect } from 'vitest'
import { getRange, getTotalPages, PAGE_SIZE } from '@/lib/pagination'

it('PAGE_SIZE는 10이다', () => {
  expect(PAGE_SIZE).toBe(10)
})

describe('getRange', () => {
  it('1페이지는 0~9', () => {
    expect(getRange(1)).toEqual({ from: 0, to: 9 })
  })
  it('2페이지는 10~19', () => {
    expect(getRange(2)).toEqual({ from: 10, to: 19 })
  })
  it('0 이하 페이지는 1페이지로 보정', () => {
    expect(getRange(0)).toEqual({ from: 0, to: 9 })
  })
})

describe('getTotalPages', () => {
  it('25개면 3페이지', () => {
    expect(getTotalPages(25)).toBe(3)
  })
  it('영상이 0개여도 최소 1페이지', () => {
    expect(getTotalPages(0)).toBe(1)
  })
})
