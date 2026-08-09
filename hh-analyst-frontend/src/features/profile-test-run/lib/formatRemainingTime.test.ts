import { describe, expect, it } from 'vitest'

import { formatRemainingTime } from './formatRemainingTime'

describe('formatRemainingTime', () => {
  it('форматирует секунды в MM:SS', () => {
    expect(formatRemainingTime(65)).toBe('01:05')
    expect(formatRemainingTime(3600)).toBe('60:00')
  })

  it('дополняет минуты и секунды нулём слева', () => {
    expect(formatRemainingTime(5)).toBe('00:05')
    expect(formatRemainingTime(60)).toBe('01:00')
  })

  it('отбрасывает дробную часть секунд', () => {
    expect(formatRemainingTime(59.9)).toBe('00:59')
  })

  it('не уходит в отрицательные значения', () => {
    expect(formatRemainingTime(-10)).toBe('00:00')
    expect(formatRemainingTime(0)).toBe('00:00')
  })
})
