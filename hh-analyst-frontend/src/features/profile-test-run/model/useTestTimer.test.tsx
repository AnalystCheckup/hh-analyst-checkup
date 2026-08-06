import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useTestTimer } from './useTestTimer'

describe('useTestTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-08-06T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('вычисляет остаток времени до expiresAt', () => {
    const { result } = renderHook(() => useTestTimer('2026-08-06T12:00:30.000Z'))

    expect(result.current.remainingSeconds).toBe(30)
    expect(result.current.isExpired).toBe(false)
  })

  it('без expiresAt считает тест завершённым', () => {
    const { result } = renderHook(() => useTestTimer(null))

    expect(result.current.remainingSeconds).toBe(0)
    expect(result.current.isExpired).toBe(true)
  })

  it('уменьшает остаток времени с каждой секундой', () => {
    const { result } = renderHook(() => useTestTimer('2026-08-06T12:00:03.000Z'))

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current.remainingSeconds).toBe(2)

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current.remainingSeconds).toBe(1)
  })

  it('становится isExpired, когда время истекло', () => {
    const { result } = renderHook(() => useTestTimer('2026-08-06T12:00:01.000Z'))

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(result.current.remainingSeconds).toBe(0)
    expect(result.current.isExpired).toBe(true)
  })

  it('пересчитывает остаток времени при смене expiresAt', () => {
    const { result, rerender } = renderHook(({ expiresAt }) => useTestTimer(expiresAt), {
      initialProps: { expiresAt: '2026-08-06T12:00:10.000Z' },
    })

    expect(result.current.remainingSeconds).toBe(10)

    rerender({ expiresAt: '2026-08-06T12:05:00.000Z' })

    expect(result.current.remainingSeconds).toBe(300)
  })
})
