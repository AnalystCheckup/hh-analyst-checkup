import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import { Pagination } from './Pagination'

describe('Pagination', () => {
  it('блокирует переход назад на первой странице', () => {
    renderWithProviders(
      <Pagination currentPage={1} pageCount={3} onPreviousPage={vi.fn()} onNextPage={vi.fn()} />,
    )

    expect(screen.getByRole('button', { name: 'Предыдущая страница' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Следующая страница' })).toBeEnabled()
  })

  it('блокирует переход вперед на последней странице', () => {
    renderWithProviders(
      <Pagination currentPage={3} pageCount={3} onPreviousPage={vi.fn()} onNextPage={vi.fn()} />,
    )

    expect(screen.getByRole('button', { name: 'Предыдущая страница' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Следующая страница' })).toBeDisabled()
  })

  it('вызывает обработчики переключения страниц', async () => {
    const user = userEvent.setup()
    const onPreviousPage = vi.fn()
    const onNextPage = vi.fn()

    renderWithProviders(
      <Pagination
        currentPage={2}
        pageCount={3}
        onPreviousPage={onPreviousPage}
        onNextPage={onNextPage}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Предыдущая страница' }))
    await user.click(screen.getByRole('button', { name: 'Следующая страница' }))

    expect(onPreviousPage).toHaveBeenCalledTimes(1)
    expect(onNextPage).toHaveBeenCalledTimes(1)
  })
})
