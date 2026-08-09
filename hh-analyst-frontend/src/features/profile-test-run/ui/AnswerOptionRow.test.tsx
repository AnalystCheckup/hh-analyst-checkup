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
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByText('Париж')).toBeInTheDocument()
  })

  it('для одиночного выбора использует role="radio"', () => {
    renderWithProviders(
      <AnswerOptionRow
        option={optionFixture}
        isSelected={false}
        isMultiple={false}
        onSelect={vi.fn()}
      />,
    )

    expect(screen.getByRole('radio')).toBeInTheDocument()
  })

  it('для множественного выбора использует role="checkbox"', () => {
    renderWithProviders(
      <AnswerOptionRow option={optionFixture} isSelected={false} isMultiple onSelect={vi.fn()} />,
    )

    expect(screen.getByRole('checkbox')).toBeInTheDocument()
  })

  it('отражает выбранность через aria-checked', () => {
    renderWithProviders(
      <AnswerOptionRow option={optionFixture} isSelected isMultiple={false} onSelect={vi.fn()} />,
    )

    expect(screen.getByRole('radio')).toHaveAttribute('aria-checked', 'true')
  })

  it('клик по варианту вызывает onSelect', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    renderWithProviders(
      <AnswerOptionRow
        option={optionFixture}
        isSelected={false}
        isMultiple={false}
        onSelect={onSelect}
      />,
    )

    await user.click(screen.getByText('Париж'))

    expect(onSelect).toHaveBeenCalledOnce()
  })

  it('нажатие Enter или пробела вызывает onSelect', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    renderWithProviders(
      <AnswerOptionRow
        option={optionFixture}
        isSelected={false}
        isMultiple={false}
        onSelect={onSelect}
      />,
    )

    screen.getByRole('radio').focus()

    await user.keyboard('{Enter}')
    await user.keyboard(' ')

    expect(onSelect).toHaveBeenCalledTimes(2)
  })

  it('нажатие других клавиш не вызывает onSelect', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()

    renderWithProviders(
      <AnswerOptionRow
        option={optionFixture}
        isSelected={false}
        isMultiple={false}
        onSelect={onSelect}
      />,
    )

    screen.getByRole('radio').focus()
    await user.keyboard('{Tab}')

    expect(onSelect).not.toHaveBeenCalled()
  })
})
