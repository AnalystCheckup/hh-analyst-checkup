// TODO: импорты понадобятся при написании тестов
import { renderWithProviders, screen } from '@tests/render'
import { vi } from 'vitest'

import type { TaskListItem } from '../../types'

import { TaskElement } from './TaskElement'

import { toId } from '@/shared/types/ids'

export const mockTask = {
  type: 'OPEN',
  id: toId(1, 'OpenTask'),
  title: 'SQL-анализ',
  withCoding: true,
  maxScore: 100,
  status: 'DRAFT',
  createdAt: '2026-06-08T15:20:00Z',
  publishedAt: '2026-06-09T15:20:00Z',
  archivedAt: null,
} satisfies TaskListItem

function renderTaskElement(task: TaskListItem = mockTask) {
  return renderWithProviders(<TaskElement task={task} chooseTask={vi.fn()} />)
}

describe('TaskElement', () => {
  it('входные данные отображаются корректно', () => {
    renderTaskElement()

    expect(screen.getByText('SQL-анализ')).toBeInTheDocument()
    expect(screen.getByText('100')).toBeInTheDocument()
    expect(screen.getByText('Открытая')).toBeInTheDocument()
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
      id: toId(2, 'TestTask'),
      title: 'Основы SQL',
      isMultiple: true,
      score: 10,
      status: 'PUBLISHED',
    })

    expect(screen.getByText('Тестовая')).toBeInTheDocument()
    expect(screen.getByText('Несколько ответов')).toBeInTheDocument()
    expect(screen.getByText('10')).toBeInTheDocument()
  })
})
