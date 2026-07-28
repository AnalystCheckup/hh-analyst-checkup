import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import { SubmitTasksDialog } from './SubmitTasksDialog'

function renderDialog(overrides: Partial<Parameters<typeof SubmitTasksDialog>[0]> = {}) {
  const onConfirm = vi.fn()
  const onCancel = vi.fn()
  const onGoToProfile = vi.fn()

  const utils = renderWithProviders(
    <SubmitTasksDialog
      stage={null}
      completedCount={1}
      totalCount={2}
      isSubmitting={false}
      error={null}
      onConfirm={onConfirm}
      onCancel={onCancel}
      onGoToProfile={onGoToProfile}
      {...overrides}
    />,
  )

  return { onConfirm, onCancel, onGoToProfile, ...utils }
}

describe('SubmitTasksDialog', () => {
  it('ничего не показывает, когда stage равен null', () => {
    renderDialog({ stage: null })

    expect(screen.queryByText('Отправить ответы?')).not.toBeInTheDocument()
  })

  it('на стадии confirm показывает вопрос и отправляет по клику', async () => {
    const user = userEvent.setup()
    const { onConfirm } = renderDialog({ stage: 'confirm' })

    expect(screen.getByText('Отправить ответы?')).toBeInTheDocument()
    expect(screen.getByText('После отправки изменить их будет нельзя')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Отправить' }))

    expect(onConfirm).toHaveBeenCalledOnce()
  })

  it('на стадии confirm закрывает диалог по отмене', async () => {
    const user = userEvent.setup()
    const { onCancel } = renderDialog({ stage: 'confirm' })

    await user.click(screen.getByRole('button', { name: 'Отмена' }))

    expect(onCancel).toHaveBeenCalledOnce()
  })

  it('на стадии incomplete показывает счётчик выполненных заданий', () => {
    renderDialog({ stage: 'incomplete', completedCount: 1, totalCount: 3 })

    expect(screen.getByText('Выполнены не все задания!')).toBeInTheDocument()
    expect(screen.getByText(/Добавлено 1 из 3/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Все равно отправить' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Вернуться к заданиям' })).toBeInTheDocument()
  })

  it('на стадии success показывает кнопку перехода в личный кабинет', async () => {
    const user = userEvent.setup()
    const { onGoToProfile } = renderDialog({ stage: 'success' })

    expect(screen.getByText('Готово! Ответы отправлены')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'В личный кабинет' }))

    expect(onGoToProfile).toHaveBeenCalledOnce()
  })

  it('показывает текст ошибки, если он передан', () => {
    renderDialog({ stage: 'confirm', error: 'Нет черновиков для отправки' })

    expect(screen.getByText('Нет черновиков для отправки')).toBeInTheDocument()
  })
})
