import { renderWithProviders, screen } from '@tests/render'
import { vi } from 'vitest'

import type { TaskListItem } from '../../types'

import { TasksList } from './TasksList'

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

const mockTasks: TaskListItem[] = [mockTask]

function renderTasksList(tasks: TaskListItem[] = []) {
  return renderWithProviders(<TasksList tasks={tasks} chooseTask={vi.fn()} isLoading={false} />)
}

describe('TasksList', () => {
  it('показывает сообщение при пустом списке задач', () => {
    renderTasksList([])

    expect(screen.getByText('Задач пока нет')).toBeInTheDocument()
  })

  it('отображает все задачи', () => {
    renderTasksList([
      { ...mockTask, id: toId(1, 'Task'), title: 'Задача 1' },
      { ...mockTask, id: toId(2, 'Task'), title: 'Задача 2' },
    ])

    expect(screen.getByText('Задача 1')).toBeInTheDocument()
    expect(screen.getByText('Задача 2')).toBeInTheDocument()
  })

  it('не показывает заглушку, если задачи есть', () => {
    renderTasksList(mockTasks)

    expect(screen.queryByText('Задач пока нет')).not.toBeInTheDocument()
  })
})
