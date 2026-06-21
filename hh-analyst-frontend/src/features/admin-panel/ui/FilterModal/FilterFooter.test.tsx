import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'

import { FilterFooter } from './FilterFooter'

function renderFilterFooter(func: () => void) {
  return renderWithProviders(<FilterFooter handleResetAndClose={func} />)
}

describe('FilterFooter', () => {
  it('отображает кнопки', () => {
    renderFilterFooter(vi.fn())

    expect(screen.getByRole('button', { name: 'Сбросить' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Показать задачи' })).toBeInTheDocument()
  })

  it('вызывает handleResetAndClose при сбросе', async () => {
    const user = userEvent.setup()
    const handleResetAndClose = vi.fn()

    renderFilterFooter(handleResetAndClose)

    await user.click(screen.getByRole('button', { name: 'Сбросить' }))

    expect(handleResetAndClose).toHaveBeenCalledTimes(1)
  })

  it('вызывает handleResetAndClose при применении', async () => {
    const user = userEvent.setup()
    const handleResetAndClose = vi.fn()

    renderFilterFooter(handleResetAndClose)

    await user.click(screen.getByRole('button', { name: 'Показать задачи' }))

    expect(handleResetAndClose).toHaveBeenCalledTimes(1)
  })
})
