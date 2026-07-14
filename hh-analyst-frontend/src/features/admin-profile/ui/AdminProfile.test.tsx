import { server } from '@tests/msw/server'
import { renderWithProviders, screen, waitFor } from '@tests/render'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
  adminProfileUserFixture,
  updateAdminProfileRequestFixture,
  updatedAdminProfileUserFixture,
} from '../testing/fixtures'
import {
  createUpdateAdminProfileHandler,
  getAdminProfileHandler,
  updateAdminProfileErrorHandler,
} from '../testing/handlers'

import { AdminProfile } from './AdminProfile'

import { store } from '@/app/store'
import { clearSession, setSessionUser } from '@/entities/session'
import type { UpdateProfileRequest } from '@/features/profile/types'

describe('AdminProfile', () => {
  beforeEach(() => {
    store.dispatch(setSessionUser(adminProfileUserFixture))
  })

  afterEach(() => {
    store.dispatch(clearSession())
  })

  it('подставляет имя и фамилию текущего администратора', () => {
    renderWithProviders(<AdminProfile />)

    expect(screen.getByRole('textbox', { name: 'Имя' })).toHaveValue('Вася')
    expect(screen.getByRole('textbox', { name: 'Фамилия' })).toHaveValue('Пупкин')
    expect(screen.getByText('Вася Пупкин')).toBeInTheDocument()
  })

  it('отправляет измененные данные и пароль', async () => {
    let receivedRequest: UpdateProfileRequest | null = null
    server.use(
      createUpdateAdminProfileHandler((request) => {
        receivedRequest = request
      }),
      getAdminProfileHandler(updatedAdminProfileUserFixture),
    )

    const { user } = renderWithProviders(<AdminProfile />)

    await user.clear(screen.getByRole('textbox', { name: 'Имя' }))
    await user.type(screen.getByRole('textbox', { name: 'Имя' }), 'Василий')
    await user.clear(screen.getByRole('textbox', { name: 'Фамилия' }))
    await user.type(screen.getByRole('textbox', { name: 'Фамилия' }), 'Петров')
    await user.type(screen.getByLabelText('Новый пароль'), 'Password1')
    await user.type(screen.getByLabelText('Повторите пароль'), 'Password1')
    await user.click(screen.getByRole('button', { name: 'Сохранить изменения' }))

    await waitFor(() => {
      expect(receivedRequest).toEqual(updateAdminProfileRequestFixture)
    })
    expect(await screen.findByText('Изменения сохранены')).toBeInTheDocument()
  })

  it('показывает ошибку при неудачном сохранении', async () => {
    server.use(updateAdminProfileErrorHandler)
    const { user } = renderWithProviders(<AdminProfile />)

    await user.click(screen.getByRole('button', { name: 'Сохранить изменения' }))

    expect(
      await screen.findByText('Не удалось сохранить профиль. Попробуйте ещё раз.'),
    ).toBeInTheDocument()
  })
})
