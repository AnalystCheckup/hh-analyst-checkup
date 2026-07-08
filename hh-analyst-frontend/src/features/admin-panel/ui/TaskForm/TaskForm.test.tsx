import type { ReactNode } from 'react'
import * as MagritteUI from '@hh.ru/magritte-ui'
import userEvent from '@testing-library/user-event'
import { deleteTaskFileHandler, getTaskFilesHandler } from '@tests/msw/handlers'
import { server } from '@tests/msw/server'
import { renderWithProviders, screen, waitFor } from '@tests/render'
import type { BottomSheetMockProps } from '@tests/types'
import { http, HttpResponse } from 'msw'

import {
  archivedDetailedTaskFixture,
  detailedTaskFixture,
  draftDetailedTask,
  publishedDetailedTaskFixture,
  taskFixture,
} from '../../testing/fixtures'
import type { DetailedTask } from '../../types'

import { TaskForm } from './TaskForm'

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

const defaultProps = {
  isOpen: true,
  onClose: vi.fn(),
  task: publishedDetailedTaskFixture,
  isSaving: false,
  isPublishing: false,
  onSave: vi.fn<() => Promise<DetailedTask>>(),
  onPublish: vi.fn<() => Promise<DetailedTask>>(),
  onTaskUpdated: vi.fn(),
}

const mockUseBreakpoint = vi.spyOn(MagritteUI, 'useBreakpoint')

function renderTaskForm(props: Partial<typeof defaultProps> = {}) {
  return renderWithProviders(<TaskForm {...defaultProps} {...props} />)
}

describe('TaskForm', () => {
  beforeEach(() => {
    mockUseBreakpoint.mockReturnValue({
      isMobile: false,
    } as ReturnType<typeof MagritteUI.useBreakpoint>)

    server.use(
      http.get('*/admin/openTasks/:taskId', () => HttpResponse.json(publishedDetailedTaskFixture)),
      getTaskFilesHandler,
    )
  })

  afterEach(() => {
    vi.clearAllMocks()
    mockUseBreakpoint.mockReset()
  })

  it('показывает опубликованную задачу в режиме просмотра с файлами', async () => {
    renderTaskForm()

    expect(screen.getByTestId('modal')).toBeInTheDocument()
    expect(screen.getByText('Задача №1')).toBeInTheDocument()
    expect(screen.getByText('Опубликована')).toBeInTheDocument()
    expect(await screen.findByText('Решите задачу с использованием SQL')).toBeInTheDocument()
    expect(await screen.findByText('dataset.csv')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Проверка' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Архивировать' })).toBeInTheDocument()
  })

  it('архивирует опубликованную задачу', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const onTaskUpdated = vi.fn()

    server.use(
      http.post('*/admin/openTasks/:taskId/archive', () =>
        HttpResponse.json(archivedDetailedTaskFixture),
      ),
    )

    renderTaskForm({ onClose, onTaskUpdated })

    await user.click(await screen.findByRole('button', { name: 'Архивировать' }))

    await waitFor(() => {
      expect(onTaskUpdated).toHaveBeenCalledWith(archivedDetailedTaskFixture)
    })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('показывает в черновике уже прикрепленные файлы и кнопку публикации', async () => {
    server.use(http.get('*/admin/openTasks/:taskId', () => HttpResponse.json(draftDetailedTask)))

    renderTaskForm({ task: detailedTaskFixture })

    expect(await screen.findByRole('button', { name: 'Опубликовать' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Сохранить изменения' })).toBeInTheDocument()
    expect(await screen.findByText('Уже прикреплены')).toBeInTheDocument()
    expect(screen.getByText('dataset.csv')).toBeInTheDocument()
  })

  it('удаляет уже прикрепленный файл из черновика', async () => {
    const user = userEvent.setup()

    server.use(
      http.get('*/admin/openTasks/:taskId', () => HttpResponse.json(draftDetailedTask)),
      deleteTaskFileHandler,
    )

    renderTaskForm({ task: detailedTaskFixture })

    expect(await screen.findByText('dataset.csv')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Удалить файл dataset.csv' }))

    await waitFor(() => {
      expect(screen.queryByText('dataset.csv')).not.toBeInTheDocument()
    })
    expect(screen.getByText('К черновику пока не прикреплены файлы.')).toBeInTheDocument()
  })

  it('публикует черновик через onPublish', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const onTaskUpdated = vi.fn()
    const onPublish = vi
      .fn<() => Promise<DetailedTask>>()
      .mockResolvedValue(publishedDetailedTaskFixture)

    server.use(http.get('*/admin/openTasks/:taskId', () => HttpResponse.json(draftDetailedTask)))

    renderTaskForm({
      task: detailedTaskFixture,
      onClose,
      onPublish,
      onTaskUpdated,
    })

    await user.click(await screen.findByRole('button', { name: 'Опубликовать' }))

    await waitFor(() => {
      expect(onPublish).toHaveBeenCalledWith(taskFixture.id, expect.any(Object))
    })
    expect(onTaskUpdated).toHaveBeenCalledWith(publishedDetailedTaskFixture)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
