import { screen } from '@testing-library/react'
import { renderWithProviders } from '@tests/render'

import type { TaskDetail } from '../../types'

import { TaskDetailHeader } from './TaskDetailHeader'

import { toId } from '@/shared/types/ids'

const detail: TaskDetail = {
  assignmentId: toId(1, 'Assignment'),
  taskId: toId(1, 'Task'),
  kind: 'WRITTEN',
  title: 'Аналитическая задача',
  maxScore: 100,
  description: '## Условие\n\nФормула: $x^2 + y^2 = z^2$',
  meta: '1 задание',
  materials: [],
  answerFiles: [],
}

describe('TaskDetailHeader', () => {
  it('выводит описание задачи как Markdown и LaTeX', () => {
    renderWithProviders(<TaskDetailHeader detail={detail} />)

    expect(screen.getByRole('heading', { name: 'Условие' })).toBeInTheDocument()
    expect(screen.getByText('x^2 + y^2 = z^2', { selector: '.katex annotation' })).toHaveProperty(
      'textContent',
      'x^2 + y^2 = z^2',
    )
  })
})
