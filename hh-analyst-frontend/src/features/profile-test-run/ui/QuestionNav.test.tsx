import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import type { AssignedTestTaskDto } from '../types'

import { QuestionNav } from './QuestionNav'

const tasksFixture: AssignedTestTaskDto[] = [
  {
    id: 1,
    testTask: { id: 101, title: 'Q1', isMultiple: false, score: 10, answerOptions: [] },
    selectedOptionIds: [],
  },
  {
    id: 2,
    testTask: { id: 102, title: 'Q2', isMultiple: false, score: 10, answerOptions: [] },
    selectedOptionIds: [5],
  },
  {
    id: 3,
    testTask: { id: 103, title: 'Q3', isMultiple: false, score: 10, answerOptions: [] },
    selectedOptionIds: [],
  },
]

describe('QuestionNav', () => {
  it('отображает кнопку для каждого вопроса теста', () => {
    renderWithProviders(
      <QuestionNav tasks={tasksFixture} currentIndex={0} answers={{}} onSelect={vi.fn()} />,
    )

    expect(screen.getAllByRole('tab')).toHaveLength(3)
  })

  it('помечает текущий вопрос как выбранный', () => {
    renderWithProviders(
      <QuestionNav tasks={tasksFixture} currentIndex={1} answers={{}} onSelect={vi.fn()} />,
    )

    expect(screen.getByRole('tab', { name: 'Вопрос 2' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Вопрос 1' })).toHaveAttribute('aria-selected', 'false')
  })

  it('клик по номеру вопроса вызывает onSelect с его индексом', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    renderWithProviders(
      <QuestionNav tasks={tasksFixture} currentIndex={0} answers={{}} onSelect={onSelect} />,
    )

    await user.click(screen.getByRole('tab', { name: 'Вопрос 3' }))

    expect(onSelect).toHaveBeenCalledWith(2)
  })

  it('отвеченные вопросы отличаются модификатором от неотвеченных', () => {
    renderWithProviders(
      <QuestionNav tasks={tasksFixture} currentIndex={0} answers={{ 2: [5] }} onSelect={vi.fn()} />,
    )

    expect(screen.getByRole('tab', { name: 'Вопрос 2' }).className).toContain(
      'question-nav__item--answered',
    )
    expect(screen.getByRole('tab', { name: 'Вопрос 3' }).className).not.toContain(
      'question-nav__item--answered',
    )
  })
})
