import { server } from '@tests/msw/server'
import { renderWithProviders, screen, waitFor } from '@tests/render'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
  sessionUserFixture,
  updatedSessionUserFixture,
  updateProfileRequestFixture,
} from '../testing/fixtures'
import {
  createUpdateProfileHandler,
  getProfileHandler,
  getUniversitiesHandler,
} from '../testing/handlers'
import type { UpdateProfileRequest } from '../types'

import { ProfileCard } from './ProfileCard'

import { store } from '@/app/store'
import { clearSession, setSessionUser } from '@/entities/session'
import { toId } from '@/shared/types/ids'

describe('ProfileCard', () => {
  beforeEach(() => {
    store.dispatch(setSessionUser(sessionUserFixture))
  })

  afterEach(() => {
    store.dispatch(clearSession())
  })

  it('показывает ФИО, возраст и вуз кандидата', () => {
    renderWithProviders(<ProfileCard />)

    expect(screen.getByText('Иванов Иван Иванович')).toBeInTheDocument()
    expect(screen.getByText('Возраст: 24')).toBeInTheDocument()
    expect(screen.getByText('ВУЗ: МГУ')).toBeInTheDocument()
  })

  it('позволяет изменить личные данные кандидата без изменения ФИО', async () => {
    let receivedRequest: UpdateProfileRequest | null = null
    server.use(
      createUpdateProfileHandler((request) => {
        receivedRequest = request
      }),
      getProfileHandler({
        ...updatedSessionUserFixture,
        firstName: sessionUserFixture.firstName,
        lastName: sessionUserFixture.lastName,
        middleName: sessionUserFixture.middleName,
      }),
      getUniversitiesHandler,
    )

    const { user } = renderWithProviders(<ProfileCard />)
    await user.click(screen.getByRole('button', { name: 'Редактировать' }))

    expect(screen.queryByLabelText('Фамилия')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Имя')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Отчество')).not.toBeInTheDocument()
    expect(screen.getByText('Иванов Иван Иванович')).toBeInTheDocument()

    await user.clear(screen.getByLabelText('Дата рождения'))
    await user.type(screen.getByLabelText('Дата рождения'), '20.05.2000')
    await user.click(screen.getByLabelText('ВУЗ'))

    const universitySearch = await screen.findByRole('textbox', {
      name: 'Поиск',
    })
    await user.type(universitySearch, 'СПб')

    await user.click(await screen.findByText('СПбГУ'))
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    await waitFor(() => {
      expect(receivedRequest).toEqual({
        ...updateProfileRequestFixture,
        birthDate: '2000-05-20',
        universityId: toId(2, 'University'),
      })
    })
    expect(await screen.findByText('Иванов Иван Иванович')).toBeInTheDocument()
    expect(screen.getByText('Возраст: 26')).toBeInTheDocument()
    expect(screen.getByText('ВУЗ: СПбГУ')).toBeInTheDocument()
  })
})
