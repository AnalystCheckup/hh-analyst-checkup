import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'

import { FilterFooter } from './FilterFooter'

function renderFilterFooter(onReset: () => void, onApply: () => void = vi.fn()) {
  return renderWithProviders(<FilterFooter onReset={onReset} onApply={onApply} />)
}

describe('FilterFooter', () => {
  it('отображает кнопки', () => {
    renderFilterFooter(vi.fn())

    expect(screen.getByRole('button', { name: 'Сбросить' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Показать задачи' })).toBeInTheDocument()
  })

  it('вызывает handleResetAndClose при сбросе', async () => {
    const user = userEvent.setup()
    const onReset = vi.fn()

    renderFilterFooter(onReset)

    await user.click(screen.getByRole('button', { name: 'Сбросить' }))

    expect(onReset).toHaveBeenCalledTimes(1)
  })

  it('вызывает handleResetAndClose при применении', async () => {
    const user = userEvent.setup()
    const onApply = vi.fn()

    renderFilterFooter(vi.fn(), onApply)

    await user.click(screen.getByRole('button', { name: 'Показать задачи' }))

    expect(onApply).toHaveBeenCalledTimes(1)
  })
})
