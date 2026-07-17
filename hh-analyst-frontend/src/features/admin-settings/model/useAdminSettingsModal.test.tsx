import type { ReactNode } from 'react'
import { MemoryRouter, useLocation } from 'react-router'
import { act, renderHook } from '@testing-library/react'

import { useAdminSettingsModal } from './useAdminSettingsModal'

function createWrapper(route: string) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
  }
}

describe('useAdminSettingsModal', () => {
  it('открывает настройки по query-параметру', () => {
    const { result } = renderHook(() => useAdminSettingsModal(), {
      wrapper: createWrapper('/admin-panel/tasks?modal=settings'),
    })

    expect(result.current.isSettingsOpen).toBe(true)
  })

  it('закрывает настройки и сохраняет остальные query-параметры', () => {
    const { result } = renderHook(
      () => ({
        location: useLocation(),
        settingsModal: useAdminSettingsModal(),
      }),
      {
        wrapper: createWrapper('/admin-panel/users?status=ACTIVE&modal=settings'),
      },
    )

    act(() => {
      result.current.settingsModal.closeSettings()
    })

    expect(result.current.settingsModal.isSettingsOpen).toBe(false)
    expect(result.current.location.search).toBe('?status=ACTIVE')
  })
})
