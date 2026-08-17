import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import { AnswerOptionRow } from './AnswerOptionRow'

const optionFixture = { id: 1, text: 'Париж' }

describe('AnswerOptionRow', () => {
  it('отображает текст варианта ответа', () => {
    renderWithProviders(
      <AnswerOptionRow
        option={optionFixture}
        isSelected={false}
        isMultiple={false}
        groupName="question-1"
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByText('Париж')).toBeInTheDocument()
  })

  it('для одиночного выбора рисует радиокнопку (role="radio")', () => {
    renderWithProviders(
      <AnswerOptionRow
        option={optionFixture}
        isSelected={false}
        isMultiple={false}
        groupName="question-1"
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByRole('radio')).toBeInTheDocument()
  })

  it('для множественного выбора рисует чекбокс (role="checkbox")', () => {
    renderWithProviders(
      <AnswerOptionRow
        option={optionFixture}
        isSelected={false}
        isMultiple
        groupName="question-1"
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByRole('checkbox')).toBeInTheDocument()
  })

  it('отражает выбранность через checked нативного инпута', () => {
    renderWithProviders(
      <AnswerOptionRow
        option={optionFixture}
        isSelected
        isMultiple={false}
        groupName="question-1"
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByRole('radio')).toBeChecked()
  })

  it('клик по варианту вызывает onSelect', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    renderWithProviders(
      <AnswerOptionRow
        option={optionFixture}
        isSelected={false}
        isMultiple={false}
        groupName="question-1"
        onSelect={onSelect}
      />,
    )

    await user.click(screen.getByText('Париж'))

    expect(onSelect).toHaveBeenCalledOnce()
  })

  it('нажатие пробела на сфокусированном варианте вызывает onSelect', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    renderWithProviders(
      <AnswerOptionRow
        option={optionFixture}
        isSelected={false}
        isMultiple={false}
        groupName="question-1"
        onSelect={onSelect}
      />,
    )

    screen.getByRole('radio').focus()
    await user.keyboard(' ')

    expect(onSelect).toHaveBeenCalledOnce()
  })

  it('вопросы с одним вариантом ответа группируются одним name для нативной ролевой группы', () => {
    renderWithProviders(
      <AnswerOptionRow
        option={optionFixture}
        isSelected={false}
        isMultiple={false}
        groupName="question-42"
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByRole('radio')).toHaveAttribute('name', 'question-42')
  })
})
