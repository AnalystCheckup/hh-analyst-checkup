// TODO: импорты понадобятся при написании тестов
import { renderWithProviders, screen } from '@tests/render'

import type { Task } from '../../types'

import { TaskElement } from './TaskElement'

export const mockTask: Task = {
  id: 1,
  title: 'SQL-анализ',
  shortDescription: 'Описание задачи',
  type: 'OPEN',
  maxScore: 100,
  status: 'DRAFT',
  createdAt: '2026-06-08T15:20:00Z',
  publishedAt: '2026-06-08T15:20:00Z',
  archivedAt: '2026-06-08T15:20:00Z',
}

function renderTaskElement(task = mockTask) {
  return renderWithProviders(<TaskElement task={task} />)
}

describe('TaskElement', () => {
  it('входные данные отображаются корректно', () => {
    renderTaskElement()

    expect(screen.getByText('SQL-анализ')).toBeInTheDocument()
    expect(screen.getByText('100')).toBeInTheDocument()
    expect(screen.getByText('Открытая')).toBeInTheDocument()
    expect(screen.getByText('Черновик')).toBeInTheDocument()

    const dates = screen.getAllByText('08.06.2026')
    expect(dates).toHaveLength(2)
  })

  it('корректно отображаются все заголовки', () => {
    renderTaskElement()

    expect(screen.getByText('Балл')).toBeInTheDocument()
    expect(screen.getByText('Создана')).toBeInTheDocument()
    expect(screen.getByText('Публикация')).toBeInTheDocument()
  })

  it('отображает текст типа задачи', () => {
    renderTaskElement({
      ...mockTask,
      type: 'MCQ',
    })

    expect(screen.getByText('Тестовое')).toBeInTheDocument()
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
})
