import * as MagritteUI from '@hh.ru/magritte-ui'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import type { BottomSheetMockProps, ModalMockProps } from '@tests/types'

import { FilterModal } from './FilterModal'

vi.mock('@hh.ru/magritte-ui', async () => {
  const actual = await vi.importActual<typeof MagritteUI>('@hh.ru/magritte-ui')

  return {
    ...actual,

    Modal: ({ visible, children, footer, actions }: ModalMockProps) =>
      visible ? (
        <div data-testid="modal">
          {actions}
          {children}
          {footer}
        </div>
      ) : null,

    BottomSheet: ({ visible, children, footer, header }: BottomSheetMockProps) =>
      visible ? (
        <div data-testid="bottom-sheet">
          {header}
          {children}
          {footer}
        </div>
      ) : null,
  }
})

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  onApply: vi.fn(),
  taskType: 'OPEN' as const,
  filters: { type: 'OPEN' as const },
}

const mockUseBreakpoint = vi.spyOn(MagritteUI, 'useBreakpoint')

function renderFilterModal(props: Partial<typeof defaultProps> = {}) {
  return renderWithProviders(<FilterModal {...defaultProps} {...props} />)
}

function expectCommonContent() {
  expect(screen.getByText('Статус')).toBeInTheDocument()

  expect(
    screen.getByRole('button', {
      name: 'Сбросить',
    }),
  ).toBeInTheDocument()

  expect(
    screen.getByRole('button', {
      name: 'Показать задачи',
    }),
  ).toBeInTheDocument()
}

describe('FilterModal', () => {
  afterEach(() => {
    vi.clearAllMocks()
    mockUseBreakpoint.mockReset()
  })

  it('не рендерится если закрыта', () => {
    renderFilterModal({
      isOpen: false,
    })

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
    expect(screen.queryByTestId('bottom-sheet')).not.toBeInTheDocument()
  })

  describe('desktop', () => {
    beforeEach(() => {
      mockUseBreakpoint.mockReturnValue({
        isMobile: false,
      } as ReturnType<typeof MagritteUI.useBreakpoint>)
    })

    it('рендерит modal', () => {
      renderFilterModal()

      expect(screen.getByTestId('modal')).toBeInTheDocument()
      expectCommonContent()
    })

    it('вызывает onClose по клику на крестик', async () => {
      const user = userEvent.setup()
      const onClose = vi.fn()

      renderFilterModal({ onClose })

      await user.click(screen.getByLabelText('close-filters'))

      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('применяет фильтры выбранного типа', async () => {
      const user = userEvent.setup()
      const onApply = vi.fn()

      renderFilterModal({ onApply })

      await user.click(screen.getByText('С кодингом'))
      await user.click(screen.getByRole('button', { name: 'Показать задачи' }))

      expect(onApply).toHaveBeenCalledWith({ type: 'OPEN', withCoding: true })
    })
  })

  describe('mobile', () => {
    beforeEach(() => {
      mockUseBreakpoint.mockReturnValue({
        isMobile: true,
      } as ReturnType<typeof MagritteUI.useBreakpoint>)
    })

    it('рендерит bottom sheet', () => {
      renderFilterModal()

      expect(screen.getByTestId('bottom-sheet')).toBeInTheDocument()

      expectCommonContent()
    })

    it('вызывает onClose по клику на крестик', async () => {
      const user = userEvent.setup()
      const onClose = vi.fn()

      renderFilterModal({ onClose })

      await user.click(screen.getByLabelText('close-filters'))

      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })
})
