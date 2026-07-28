import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import type { CandidateTask } from '../../types'

import { TaskListItem } from './TaskListItem'

import { toId } from '@/shared/types/ids'

const baseTask: CandidateTask = {
  assignmentId: toId(201, 'Assignment'),
  taskId: toId(301, 'OpenTask'),
  kind: 'WRITTEN',
  title: 'Отчёт по оттоку пользователей',
  maxScore: 50,
  status: 'NOT_STARTED',
}

function renderTaskListItem(task: CandidateTask, onAction = vi.fn()) {
  return { onAction, ...renderWithProviders(<TaskListItem task={task} onAction={onAction} />) }
}

describe('TaskListItem', () => {
  it('для не начатого задания показывает кнопку «Начать» и тег вида задания', () => {
    renderTaskListItem(baseTask)

    expect(screen.getByRole('button', { name: /Начать/ })).toBeInTheDocument()
    expect(screen.getByText('Логика и статистика')).toBeInTheDocument()
    expect(screen.getByText('1 задание')).toBeInTheDocument()
    expect(screen.getByText('Отчёт по оттоку пользователей')).toBeInTheDocument()
  })

  it('для задания с кодом показывает соответствующий тег', () => {
    renderTaskListItem({ ...baseTask, kind: 'CODE' })

    expect(screen.getByText('Анализ датасета')).toBeInTheDocument()
    expect(screen.getByText('Python/SQL')).toBeInTheDocument()
  })

  it('для задания в процессе показывает кнопку «Редактировать»', () => {
    renderTaskListItem({ ...baseTask, status: 'IN_PROGRESS' })

    expect(screen.getByRole('button', { name: 'Редактировать' })).toBeInTheDocument()
  })

  it('для отправленного задания показывает кнопку «Просмотреть»', () => {
    renderTaskListItem({ ...baseTask, status: 'SUBMITTED' })

    expect(screen.getByRole('button', { name: 'Просмотреть' })).toBeInTheDocument()
  })

  it('по клику на кнопку вызывает onAction с этим заданием', async () => {
    const user = userEvent.setup()
    const { onAction } = renderTaskListItem(baseTask)

    await user.click(screen.getByRole('button', { name: /Начать/ }))

    expect(onAction).toHaveBeenCalledWith(baseTask)
  })
})
