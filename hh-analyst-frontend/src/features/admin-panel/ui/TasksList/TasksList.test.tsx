import { renderWithProviders, screen } from '@tests/render'
import { vi } from 'vitest'

import type { TaskListItem } from '../../types'
import { mockTask } from '../TaskElement/TaskElement.test'

import { TasksList } from './TasksList'

import { toId } from '@/shared/types/ids'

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
      { ...mockTask, id: toId(1, 'OpenTask'), title: 'Задача 1' },
      { ...mockTask, id: toId(2, 'OpenTask'), title: 'Задача 2' },
    ])

    expect(screen.getByText('Задача 1')).toBeInTheDocument()
    expect(screen.getByText('Задача 2')).toBeInTheDocument()
  })

  it('не показывает заглушку, если задачи есть', () => {
    renderTasksList(mockTasks)

    expect(screen.queryByText('Задач пока нет')).not.toBeInTheDocument()
  })
})
