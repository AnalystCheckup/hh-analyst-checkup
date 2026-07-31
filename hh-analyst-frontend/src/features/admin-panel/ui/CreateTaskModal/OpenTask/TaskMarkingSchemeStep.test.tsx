import { useState } from 'react'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@tests/render'

import type { OpenTaskFormValues } from '../../../model/openTaskTypes'

import { TaskMarkingSchemeStep } from './TaskMarkingSchemeStep'

const values: OpenTaskFormValues = {
  taskType: 'OPEN',
  title: 'Тестовая задача',
  conditionText: 'Условие',
  withCoding: false,
  maxScore: '100',
  markingScheme: '## Критерии\n\nИтог: $S = 100$',
  files: [],
}

function TaskMarkingSchemeStepHarness() {
  const [currentValues, setCurrentValues] = useState({
    ...values,
    maxScore: '',
  })

  return (
    <TaskMarkingSchemeStep
      values={currentValues}
      errors={{}}
      onChange={(patch) => {
        setCurrentValues((values) => ({ ...values, ...patch }))
      }}
    />
  )
}

describe('TaskMarkingSchemeStep', () => {
  it('по умолчанию показывает редактор схемы оценки', () => {
    renderWithProviders(<TaskMarkingSchemeStep values={values} errors={{}} onChange={vi.fn()} />)

    expect(screen.getByRole('textbox', { name: 'Схема оценки' })).toHaveValue(values.markingScheme)
  })

  it('показывает Markdown и LaTeX схемы оценки в предпросмотре', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TaskMarkingSchemeStep values={values} errors={{}} onChange={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: 'Предпросмотр' }))

    expect(screen.getByRole('heading', { name: 'Критерии' })).toBeInTheDocument()
    expect(screen.getByText('S = 100', { selector: '.katex annotation' })).toHaveProperty(
      'textContent',
      'S = 100',
    )
  })

  it('оставляет максимальный балл пустым и позволяет повторный ввод после очистки', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TaskMarkingSchemeStepHarness />)

    const maxScoreInput = screen.getByRole('textbox', { name: 'Максимальный балл' })

    expect(maxScoreInput).toHaveValue('')

    await user.type(maxScoreInput, '5')
    expect(maxScoreInput).toHaveValue('5')

    await user.clear(maxScoreInput)
    expect(maxScoreInput).toHaveValue('')

    await user.type(maxScoreInput, '12')
    expect(maxScoreInput).toHaveValue('12')
  })
})
