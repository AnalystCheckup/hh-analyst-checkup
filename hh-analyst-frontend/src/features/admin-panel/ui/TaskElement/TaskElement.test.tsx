import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { vi } from 'vitest'

import type { TaskListItem } from '../../types'

import { TaskElement } from './TaskElement'

import { toId } from '@/shared/types/ids'

const mockTask = {
  type: 'OPEN',
  id: toId(1, 'Task'),
  title: 'SQL-анализ',
  withCoding: true,
  maxScore: 100,
  status: 'DRAFT',
  createdAt: '2026-06-08T15:20:00Z',
  publishedAt: '2026-06-09T15:20:00Z',
  archivedAt: null,
} satisfies TaskListItem

function renderTaskElement(task: TaskListItem = mockTask, chooseTask = vi.fn()) {
  return {
    chooseTask,
    ...renderWithProviders(<TaskElement task={task} chooseTask={chooseTask} />),
  }
}

describe('TaskElement', () => {
  it('входные данные отображаются корректно', () => {
    renderTaskElement()

    expect(screen.getByText('SQL-анализ')).toBeInTheDocument()
    expect(screen.getByText('100')).toBeInTheDocument()
    expect(screen.getByText('С кодингом')).toBeInTheDocument()
    expect(screen.getByText('Черновик')).toBeInTheDocument()

    expect(screen.getByText('08.06.2026')).toBeInTheDocument()
    expect(screen.getByText('09.06.2026')).toBeInTheDocument()
  })

  it('корректно отображаются все заголовки', () => {
    renderTaskElement()

    expect(screen.getByText('Балл')).toBeInTheDocument()
    expect(screen.getByText('Создана')).toBeInTheDocument()
    expect(screen.getByText('Публикация')).toBeInTheDocument()
  })

  it('отображает признак задачи без кодинга', () => {
    renderTaskElement({
      ...mockTask,
      withCoding: false,
    })

    expect(screen.getByText('Без кодинга')).toBeInTheDocument()
  })

  it('отображает текст статуса задачи', () => {
    renderTaskElement({
      ...mockTask,
      status: 'PUBLISHED',
    })

    expect(screen.getByText('Опубликована')).toBeInTheDocument()
  })

  it('форматирует даты', () => {
    renderTaskElement({
      ...mockTask,
      createdAt: '2026-12-31T23:59:59Z',
      publishedAt: '2027-01-01T00:00:00Z',
    })

    expect(screen.getByText('31.12.2026')).toBeInTheDocument()
    expect(screen.getByText('01.01.2027')).toBeInTheDocument()
  })

  it('отображает тестовую задачу', () => {
    renderTaskElement({
      type: 'MCQ',
      id: toId(2, 'Task'),
      title: 'Основы SQL',
      isMultiple: true,
      score: 10,
      status: 'PUBLISHED',
      createdAt: '2026-06-08T15:20:00Z',
      updatedAt: '2026-06-08T15:25:00Z',
      publishedAt: '2026-06-08T15:30:00Z',
      archivedAt: null,
    })

    expect(screen.getByText('Несколько ответов')).toBeInTheDocument()
    expect(screen.getByText('10')).toBeInTheDocument()
  })

  it('выбирает тестовую задачу по клику', async () => {
    const user = userEvent.setup()
    const testTask = {
      type: 'MCQ',
      id: toId(2, 'Task'),
      title: 'Основы SQL',
      isMultiple: true,
      score: 10,
      status: 'PUBLISHED',
      createdAt: '2026-06-08T15:20:00Z',
      updatedAt: '2026-06-08T15:25:00Z',
      publishedAt: '2026-06-08T15:30:00Z',
      archivedAt: null,
    } satisfies TaskListItem
    const chooseTask = vi.fn()

    renderTaskElement(testTask, chooseTask)
    await user.click(screen.getByRole('button'))

    expect(chooseTask).toHaveBeenCalledWith(testTask)
  })
})
