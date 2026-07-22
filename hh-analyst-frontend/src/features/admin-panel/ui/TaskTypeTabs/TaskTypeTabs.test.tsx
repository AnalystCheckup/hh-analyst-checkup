import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { vi } from 'vitest'

import { TaskTypeTabs } from './TaskTypeTabs'

describe('TaskTypeTabs', () => {
  it('показывает только открытые и тестовые задания', () => {
    renderWithProviders(<TaskTypeTabs value="OPEN" onChange={vi.fn()} />)

    expect(screen.getByRole('tab', { name: 'Открытые задания' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Тестовые задания' })).toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: 'Все задания' })).not.toBeInTheDocument()
  })

  it('передаёт выбранный тип задания', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    renderWithProviders(<TaskTypeTabs value="OPEN" onChange={onChange} />)

    await user.click(screen.getByRole('tab', { name: 'Тестовые задания' }))

    expect(onChange).toHaveBeenCalledWith('MCQ')
  })
})
