import type * as MagritteUi from '@hh.ru/magritte-ui'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen, waitFor } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import { CompleteReviewDialog } from './CompleteReviewDialog'

const { breakpoint } = vi.hoisted(() => ({ breakpoint: { isMobile: true } }))

vi.mock('@hh.ru/magritte-ui', async (importOriginal) => {
  const original = await importOriginal<typeof MagritteUi>()

  return {
    ...original,
    useBreakpoint: () => breakpoint,
  }
})

describe('CompleteReviewDialog', () => {
  it('показывает мобильное подтверждение и завершает ревью', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const onConfirm = vi.fn().mockResolvedValue(true)

    renderWithProviders(
      <CompleteReviewDialog
        isOpen
        isSubmitting={false}
        error={null}
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    )

    expect(screen.getByText('Завершить ревью?')).toBeInTheDocument()
    expect(
      screen.getByText(/После завершения оценки и комментарии нельзя будет изменить/),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Завершить' }))

    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledOnce()
      expect(onClose).toHaveBeenCalledOnce()
    })
  })
})
