import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import { Pagination } from './Pagination'

describe('Pagination', () => {
  it('блокирует переход назад на первой странице', () => {
    renderWithProviders(
      <Pagination
        position={'center'}
        currentPage={1}
        pageCount={3}
        onPreviousPage={vi.fn()}
        onNextPage={vi.fn()}
        onPageChange={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Предыдущая страница' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Следующая страница' })).toBeEnabled()
  })

  it('блокирует переход вперед на последней странице', () => {
    renderWithProviders(
      <Pagination
        position={'center'}
        currentPage={3}
        pageCount={3}
        onPreviousPage={vi.fn()}
        onNextPage={vi.fn()}
        onPageChange={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: 'Предыдущая страница' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Следующая страница' })).toBeDisabled()
  })

  it('вызывает обработчики переключения страниц', async () => {
    const user = userEvent.setup()
    const onPreviousPage = vi.fn()
    const onNextPage = vi.fn()
    const onPageChange = vi.fn()

    renderWithProviders(
      <Pagination
        position="center"
        currentPage={2}
        pageCount={3}
        onPreviousPage={onPreviousPage}
        onNextPage={onNextPage}
        onPageChange={onPageChange}
      />,
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Предыдущая страница',
      }),
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Следующая страница',
      }),
    )

    await user.click(
      screen.getByRole('button', {
        name: '3',
      }),
    )

    expect(onPreviousPage).toHaveBeenCalledTimes(1)
    expect(onNextPage).toHaveBeenCalledTimes(1)
    expect(onPageChange).toHaveBeenCalledWith(3)
  })

  it('показывает номера видимых страниц и помечает текущую', () => {
    renderWithProviders(
      <Pagination
        position={'center'}
        currentPage={5}
        pageCount={8}
        visibleCount={4}
        onPreviousPage={vi.fn()}
        onNextPage={vi.fn()}
        onPageChange={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: '3' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '4' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '5' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: '6' })).toBeInTheDocument()
  })
})
