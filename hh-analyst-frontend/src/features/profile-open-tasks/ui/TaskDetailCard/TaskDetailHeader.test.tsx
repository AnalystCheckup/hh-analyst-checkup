import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it } from 'vitest'

import { assignedCodeOpenTaskFixture, assignedWrittenOpenTaskFixture } from '../../testing/fixtures'
import type { TaskDetail } from '../../types'

import { TaskDetailHeader } from './TaskDetailHeader'

function toDetail(kind: TaskDetail['kind']): TaskDetail {
  const fixture = kind === 'CODE' ? assignedCodeOpenTaskFixture : assignedWrittenOpenTaskFixture

  return {
    assignmentId: fixture.assignmentId,
    taskId: fixture.openTaskResponse.id,
    kind,
    title: fixture.openTaskResponse.title,
    maxScore: fixture.openTaskResponse.maxScore,
    description: fixture.openTaskResponse.conditionText,
    materials: fixture.openTaskResponse.files,
    answerId: null,
    answerStatus: null,
    answerFiles: [],
  }
}

describe('TaskDetailHeader', () => {
  it('для письменного задания показывает соответствующий тег', () => {
    const { title, conditionText } = assignedWrittenOpenTaskFixture.openTaskResponse

    renderWithProviders(<TaskDetailHeader detail={toDetail('WRITTEN')} />)

    expect(screen.getByText('Логика и статистика')).toBeInTheDocument()
    expect(screen.getByText('1 задание')).toBeInTheDocument()
    expect(screen.getByText(title)).toBeInTheDocument()
    expect(screen.getByText(conditionText)).toBeInTheDocument()
  })

  it('для задания с кодом показывает соответствующий тег', () => {
    renderWithProviders(<TaskDetailHeader detail={toDetail('CODE')} />)

    expect(screen.getByText('Анализ датасета')).toBeInTheDocument()
    expect(screen.getByText('Python/SQL')).toBeInTheDocument()
  })

  it('выводит описание задания как Markdown и LaTeX', () => {
    const detail: TaskDetail = {
      ...toDetail('WRITTEN'),
      description: '## Условие\n\nФормула: $x^2 + y^2 = z^2$',
    }

    renderWithProviders(<TaskDetailHeader detail={detail} />)

    expect(screen.getByRole('heading', { name: 'Условие' })).toBeInTheDocument()
    expect(screen.getByText('x^2 + y^2 = z^2', { selector: '.katex annotation' })).toHaveProperty(
      'textContent',
      'x^2 + y^2 = z^2',
    )
  })
})
