import { renderWithProviders, screen } from '@tests/render'
import { vi } from 'vitest'

import type { Task } from '../../types'
import { mockTask } from '../TaskElement/TaskElement.test'

import { TasksList } from './TasksList'

const mockTasks: Task[] = [mockTask]

function renderTasksList(tasks: Task[] = []) {
  return renderWithProviders(<TasksList tasks={tasks} chooseTask={vi.fn()} isLoading={false} />)
}

describe('TasksList', () => {
  it('показывает сообщение при пустом списке задач', () => {
    renderTasksList([])

    expect(screen.getByText('Задач пока нет')).toBeInTheDocument()
  })

  it('отображает все задачи', () => {
    renderTasksList([
      { ...mockTask, id: 1, title: 'Задача 1' },
      { ...mockTask, id: 2, title: 'Задача 2' },
    ])

    expect(screen.getByText('Задача 1')).toBeInTheDocument()
    expect(screen.getByText('Задача 2')).toBeInTheDocument()
  })

  it('не показывает заглушку, если задачи есть', () => {
    renderTasksList(mockTasks)

    expect(screen.queryByText('Задач пока нет')).not.toBeInTheDocument()
  })
})
