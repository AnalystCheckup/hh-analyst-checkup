import type { ReactNode } from 'react'
import type * as MagritteUI from '@hh.ru/magritte-ui'
import { renderWithProviders, screen } from '@tests/render'

import { AdminSettingsModal } from './AdminSettingsModal'

vi.mock('@hh.ru/magritte-ui', async () => {
  const actual = await vi.importActual<typeof MagritteUI>('@hh.ru/magritte-ui')

  return {
    ...actual,
    BottomSheet: ({
      visible,
      header,
      children,
    }: {
      visible: boolean
      header: ReactNode
      children: ReactNode
    }) =>
      visible ? (
        <div>
          {header}
          {children}
        </div>
      ) : null,
    useBreakpoint: () => ({ isMobile: true }),
  }
})

vi.mock('../model/useAdminSettings', () => ({
  useAdminSettings: () => ({}),
}))

vi.mock('./AdminSettingsModalContent', () => ({
  AdminSettingsModalContent: () => <div>Содержимое настроек</div>,
}))

vi.mock('./AdminSettingsModalFooter', () => ({
  AdminSettingsModalFooter: () => <div>Действия</div>,
}))

describe('AdminSettingsModal', () => {
  it('рендерит мобильный header на непрозрачном фоне', () => {
    renderWithProviders(<AdminSettingsModal isOpen onClose={vi.fn()} />)

    const title = screen.getByText('Настройки')
    const header = title.closest<HTMLElement>('[style*="bottom-sheet-background"]')

    expect(header).not.toBeNull()
    expect(header).toHaveStyle({
      background: 'var(--magritte-color-component-bottom-sheet-background-content-v24-7-0)',
    })
  })
})
