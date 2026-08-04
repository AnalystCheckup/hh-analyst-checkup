import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { expect, it, vi } from 'vitest'

import { DisableButton } from './DisableButton'

it('рендерит кнопку отключения с русской подписью', () => {
  renderWithProviders(<DisableButton />)

  expect(screen.getByRole('button', { name: 'Отключить' })).toBeInTheDocument()
  expect(screen.getByText('Отключить')).toBeInTheDocument()
})

it('вызывает обработчик, когда отключение доступно', async () => {
  const user = userEvent.setup()
  const onClick = vi.fn()

  renderWithProviders(<DisableButton onClick={onClick} />)

  await user.click(screen.getByRole('button', { name: 'Отключить' }))

  expect(onClick).toHaveBeenCalledTimes(1)
})

it('блокирует действие, когда отключение недоступно', async () => {
  const user = userEvent.setup()
  const onClick = vi.fn()

  renderWithProviders(<DisableButton canDisable={false} onClick={onClick} />)

  await user.click(screen.getByRole('button', { name: 'Отключить' }))

  expect(onClick).not.toHaveBeenCalled()
})
