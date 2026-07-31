import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'

import { useTestTaskForm } from '../../../model/useTestTaskForm'

import { TestTaskAnswerOptions } from './TestTaskAnswerOptions'

const getAnswerOption = (number: number) =>
  screen.getByRole('checkbox', {
    name: `Вариант ${number.toString()} — правильный ответ`,
  })

function TestTaskAnswerOptionsHarness() {
  const form = useTestTaskForm()

  return (
    <TestTaskAnswerOptions
      options={form.values.answerOptions}
      isMultiple={form.values.isMultiple}
      onMultipleChange={form.setIsMultiple}
      onAdd={form.addAnswerOption}
      onRemove={form.removeAnswerOption}
      onTextChange={form.updateAnswerOptionText}
      onCorrectChange={form.setAnswerOptionCorrect}
    />
  )
}

describe('TestTaskAnswerOptions', () => {
  it('добавляет, редактирует и удаляет вариант ответа', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    expect(screen.getAllByRole('textbox')).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: 'Добавить вариант' }))
    await user.type(screen.getByRole('textbox', { name: 'Вариант ответа 3' }), 'Ответ')

    expect(screen.getAllByRole('textbox')).toHaveLength(3)
    expect(screen.getByDisplayValue('Ответ')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Удалить вариант ответа 3' }))

    expect(screen.getAllByRole('textbox')).toHaveLength(2)
  })

  it('не позволяет удалить обязательные два варианта', () => {
    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    expect(screen.getByRole('button', { name: 'Удалить вариант ответа 1' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Удалить вариант ответа 2' })).toBeDisabled()
  })

  it('добавляет не больше шести вариантов и блокирует кнопку на максимуме', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    const addButton = screen.getByRole('button', { name: 'Добавить вариант' })

    for (let index = 2; index < 6; index += 1) {
      await user.click(addButton)
    }

    expect(screen.getAllByRole('textbox')).toHaveLength(6)
    expect(screen.getByText('6 из 6')).toBeInTheDocument()
    expect(addButton).toBeDisabled()

    await user.click(addButton)
    expect(screen.getAllByRole('textbox')).toHaveLength(6)
  })

  it('перенумеровывает оставшиеся варианты после удаления', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    await user.click(screen.getByRole('button', { name: 'Добавить вариант' }))
    await user.type(screen.getByRole('textbox', { name: 'Вариант ответа 3' }), 'Третий')
    await user.click(screen.getByRole('button', { name: 'Удалить вариант ответа 2' }))

    expect(screen.getAllByRole('textbox')).toHaveLength(2)
    expect(screen.getByDisplayValue('Третий')).toBeInTheDocument()
    expect(getAnswerOption(2)).toBeInTheDocument()
    expect(
      screen.queryByRole('checkbox', {
        name: 'Вариант 3 — правильный ответ',
      }),
    ).not.toBeInTheDocument()
  })

  it('в одиночном режиме переключает правильный ответ', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    const firstOption = getAnswerOption(1)
    const secondOption = getAnswerOption(2)

    await user.click(firstOption)
    expect(firstOption).toBeChecked()
    expect(firstOption).toHaveAttribute('aria-checked', 'true')

    await user.click(secondOption)
    expect(firstOption).not.toBeChecked()
    expect(secondOption).toBeChecked()
  })

  it('в множественном режиме позволяет отметить несколько правильных ответов', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    await user.click(
      screen.getByRole('checkbox', { name: 'Разрешить несколько правильных ответов' }),
    )

    const firstOption = getAnswerOption(1)
    const secondOption = getAnswerOption(2)

    await user.click(firstOption)
    await user.click(secondOption)

    expect(firstOption).toBeChecked()
    expect(secondOption).toBeChecked()
  })

  it('при возврате в одиночный режим оставляет первый правильный вариант', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    const multipleCheckbox = screen.getByRole('checkbox', {
      name: 'Разрешить несколько правильных ответов',
    })
    const firstOption = getAnswerOption(1)
    const secondOption = getAnswerOption(2)

    await user.click(multipleCheckbox)
    await user.click(firstOption)
    await user.click(secondOption)
    expect(firstOption).toBeChecked()
    expect(secondOption).toBeChecked()

    await user.click(multipleCheckbox)
    expect(firstOption).toBeChecked()
    expect(secondOption).not.toBeChecked()
  })

  it('повторный клик снимает отметку правильного варианта', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    const firstOption = getAnswerOption(1)

    await user.click(firstOption)
    await user.click(firstOption)

    expect(firstOption).not.toBeChecked()
  })

  it('не меняет правильность при редактировании текста и удалении', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    const firstOption = getAnswerOption(1)

    await user.type(screen.getByRole('textbox', { name: 'Вариант ответа 1' }), 'Ответ')

    expect(firstOption).not.toBeChecked()

    await user.click(screen.getByRole('button', { name: 'Добавить вариант' }))
    await user.click(screen.getByRole('button', { name: 'Удалить вариант ответа 3' }))

    expect(firstOption).not.toBeChecked()
  })

  it('пробел в поле ответа не переключает правильность карточки', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    const firstOption = getAnswerOption(1)
    const firstInput = screen.getByRole('textbox', { name: 'Вариант ответа 1' })

    await user.click(firstInput)
    await user.keyboard('Ответ с пробелом')

    expect(firstInput).toHaveValue('Ответ с пробелом')
    expect(firstOption).not.toBeChecked()
  })

  it('переключает правильность карточки с клавиатуры', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    const firstOption = getAnswerOption(1)

    firstOption.focus()
    await user.keyboard('{Enter}')
    expect(firstOption).toBeChecked()

    await user.keyboard(' ')
    expect(firstOption).not.toBeChecked()
  })

  it('другие клавиши не меняют состояние карточки', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskAnswerOptionsHarness />)

    const firstOption = getAnswerOption(1)

    firstOption.focus()
    await user.keyboard('{ArrowDown}')
    await user.keyboard('{Escape}')

    expect(firstOption).not.toBeChecked()
  })
})
