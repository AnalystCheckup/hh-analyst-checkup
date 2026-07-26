import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'

import { useTestTaskForm } from '../../../model/useTestTaskForm'

import { TestTaskContent } from './TestTaskContent'

function TestTaskContentHarness() {
  const form = useTestTaskForm()

  return <TestTaskContent form={form} />
}

describe('TestTaskContent', () => {
  it('хранит название и баллы в общей модели формы', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TestTaskContentHarness />)

    const titleInput = screen.getByRole('textbox', { name: 'Название' })
    const scoreInput = screen.getByRole('textbox', { name: 'Количество баллов' })

    expect(scoreInput).toHaveValue('')

    await user.type(titleInput, 'Основы SQL')
    await user.type(scoreInput, '5')

    expect(titleInput).toHaveValue('Основы SQL')
    expect(scoreInput).toHaveValue('5')

    await user.clear(scoreInput)
    expect(scoreInput).toHaveValue('')

    await user.type(scoreInput, '12')
    expect(scoreInput).toHaveValue('12')
  })
})
