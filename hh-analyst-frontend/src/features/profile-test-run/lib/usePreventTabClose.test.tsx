import { renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { usePreventTabClose } from './usePreventTabClose'

function dispatchBeforeUnload() {
  const event = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(event)
  return event
}

describe('usePreventTabClose', () => {
  it('предотвращает закрытие вкладки, когда isActive true', () => {
    renderHook(() => {
      usePreventTabClose(true)
    })

    const event = dispatchBeforeUnload()

    expect(event.defaultPrevented).toBe(true)
  })

  it('не мешает закрытию вкладки, когда isActive false', () => {
    renderHook(() => {
      usePreventTabClose(false)
    })

    const event = dispatchBeforeUnload()

    expect(event.defaultPrevented).toBe(false)
  })

  it('снимает обработчик после смены isActive на false', () => {
    const { rerender } = renderHook(
      ({ isActive }) => {
        usePreventTabClose(isActive)
      },
      {
        initialProps: { isActive: true },
      },
    )

    rerender({ isActive: false })

    const event = dispatchBeforeUnload()

    expect(event.defaultPrevented).toBe(false)
  })

  it('снимает обработчик при размонтировании', () => {
    const { unmount } = renderHook(() => {
      usePreventTabClose(true)
    })

    unmount()

    const event = dispatchBeforeUnload()

    expect(event.defaultPrevented).toBe(false)
  })
})
