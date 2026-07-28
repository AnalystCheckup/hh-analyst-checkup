import type { ComponentProps, ReactNode } from 'react'
import * as MagritteUI from '@hh.ru/magritte-ui'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import type { BottomSheetMockProps } from '@tests/types'

import { CreateTaskModal } from './CreateTaskModal'

type CreateTaskModalProps = ComponentProps<typeof CreateTaskModal>

type ModalMockProps = {
  visible?: boolean
  title?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  actions?: ReactNode
}

vi.mock('@hh.ru/magritte-ui', async () => {
  const actual = await vi.importActual<typeof MagritteUI>('@hh.ru/magritte-ui')

  return {
    ...actual,

    Modal: ({ visible, title, children, footer, actions }: ModalMockProps) =>
      visible ? (
        <div data-testid="modal">
          {title}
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

const defaultProps: CreateTaskModalProps = {
  isOpen: true,
  taskType: 'OPEN',
  onClose: vi.fn(),
  onSaveDraft: vi.fn(),
  onSubmit: vi.fn(),
}

const mockUseBreakpoint = vi.spyOn(MagritteUI, 'useBreakpoint')

function renderCreateTaskModal(props: Partial<CreateTaskModalProps> = {}) {
  return renderWithProviders(<CreateTaskModal {...defaultProps} {...props} />)
}

describe('CreateTaskModal', () => {
  afterEach(() => {
    vi.clearAllMocks()
    mockUseBreakpoint.mockReset()
  })

  it('не рендерится если закрыта', () => {
    mockUseBreakpoint.mockReturnValue({
      isMobile: false,
    } as ReturnType<typeof MagritteUI.useBreakpoint>)

    renderCreateTaskModal({ isOpen: false })

    expect(screen.queryByTestId('modal')).not.toBeInTheDocument()
  })

  it('рендерит форму открытой задачи на desktop', () => {
    mockUseBreakpoint.mockReturnValue({
      isMobile: false,
    } as ReturnType<typeof MagritteUI.useBreakpoint>)

    renderCreateTaskModal()

    expect(screen.getByTestId('modal')).toBeInTheDocument()
    expect(screen.getByText('Создание задачи')).toBeInTheDocument()
    expect(screen.getByText('Название')).toBeInTheDocument()
    expect(screen.getByText('Условие задачи')).toBeInTheDocument()
    expect(screen.getByText('Файлы')).toBeInTheDocument()
    expect(screen.getByText('Максимальный балл')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Сохранить как черновик' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Опубликовать' })).toBeInTheDocument()
  })

  it('рендерит форму тестовой задачи с футером', () => {
    mockUseBreakpoint.mockReturnValue({
      isMobile: false,
    } as ReturnType<typeof MagritteUI.useBreakpoint>)

    renderCreateTaskModal({ taskType: 'MCQ' })

    expect(screen.getByTestId('modal')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Сохранить как черновик' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Опубликовать' })).toBeInTheDocument()
  })

  it('рендерит bottom sheet на mobile', () => {
    mockUseBreakpoint.mockReturnValue({
      isMobile: true,
    } as ReturnType<typeof MagritteUI.useBreakpoint>)

    renderCreateTaskModal()

    expect(screen.getByTestId('bottom-sheet')).toBeInTheDocument()
    expect(screen.getByText('Создание задачи')).toBeInTheDocument()
  })

  it('вызывает onClose по клику на крестик', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()

    mockUseBreakpoint.mockReturnValue({
      isMobile: false,
    } as ReturnType<typeof MagritteUI.useBreakpoint>)

    renderCreateTaskModal({ onClose })

    await user.click(screen.getByLabelText('close-task-form'))

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
