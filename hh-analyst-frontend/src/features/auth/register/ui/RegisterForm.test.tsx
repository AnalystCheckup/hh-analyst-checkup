import { server } from '@tests/msw/server'
import { renderWithProviders, screen, waitFor } from '@tests/render'
import { http, HttpResponse } from 'msw'

import type { RegisterRequest } from '../types'

import { RegisterForm } from './RegisterForm'

const COMPLETE_PROFILE_URL = '*/api/profile/complete'
const PROFILE_URL = '*/api/profile'

function renderRegisterForm() {
  return renderWithProviders(<RegisterForm />)
}

describe('RegisterForm', () => {
  it('рендерится все корректно', () => {
    renderRegisterForm()

    expect(screen.getByText('Регистрация')).toBeInTheDocument()

    expect(screen.getByLabelText('Имя')).toBeInTheDocument()
    expect(screen.getByLabelText('Фамилия')).toBeInTheDocument()
    expect(screen.getByLabelText('Отчество')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Нет отчества' })).not.toBeChecked()
    expect(screen.getByLabelText('Отчество')).toBeEnabled()

    expect(screen.getByRole('button', { name: 'Зарегистрироваться' })).toBeInTheDocument()
  })

  it('позволяет заполнить имя и фамилию', async () => {
    const { user } = renderRegisterForm()

    await user.type(screen.getByLabelText('Фамилия'), 'Сина')
    await user.type(screen.getByLabelText('Имя'), 'Джон')
    await user.type(screen.getByLabelText('Отчество'), 'Сергеевич')

    expect(screen.getByLabelText('Фамилия')).toHaveValue('Сина')
    expect(screen.getByLabelText('Имя')).toHaveValue('Джон')
    expect(screen.getByLabelText('Отчество')).toHaveValue('Сергеевич')
  })

  it('отключает и очищает отчество по выбору «Нет отчества»', async () => {
    const { user } = renderRegisterForm()
    const middleNameInput = screen.getByLabelText('Отчество')

    await user.type(middleNameInput, 'Сергеевич')
    await user.click(screen.getByRole('checkbox', { name: 'Нет отчества' }))

    expect(middleNameInput).toBeDisabled()
    expect(middleNameInput).toHaveValue('')

    await user.click(screen.getByRole('checkbox', { name: 'Нет отчества' }))
    expect(middleNameInput).toBeEnabled()
  })

  it('показывает ошибку, если отправить пустую форму', async () => {
    const { user } = renderRegisterForm()

    await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))
    expect(await screen.findByText('Заполните имя и фамилию')).toBeInTheDocument()
  })

  it('показывает ошибку, если имя или фамилия введены некорректно', async () => {
    const { user } = renderRegisterForm()

    await user.type(screen.getByLabelText('Фамилия'), 'Сина')
    await user.type(screen.getByLabelText('Имя'), 'Джон123')
    await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))

    expect(
      await screen.findByText('Фамилия, имя и отчество должны содержать только буквы'),
    ).toBeInTheDocument()
  })

  it('показывает подтверждение ФИО перед регистрацией', async () => {
    const { user } = renderRegisterForm()

    await user.type(screen.getByLabelText('Фамилия'), 'Сина')
    await user.type(screen.getByLabelText('Имя'), 'Джон')
    await user.type(screen.getByLabelText('Отчество'), 'Сергеевич')
    await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))

    expect(screen.getByText('Проверьте ваши данные')).toBeInTheDocument()
    expect(screen.getByText('Сина Джон Сергеевич')).toBeInTheDocument()
    expect(screen.getByText('После регистрации изменить ФИО будет нельзя.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Подтвердить' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Отмена' })).toBeInTheDocument()
  })

  it('закрывает подтверждение ФИО без отправки регистрации', async () => {
    let receivedRequest: RegisterRequest | null = null
    server.use(
      http.post(COMPLETE_PROFILE_URL, async ({ request }) => {
        receivedRequest = (await request.json()) as RegisterRequest
        return new HttpResponse(null, { status: 200 })
      }),
    )

    const { user } = renderRegisterForm()

    await user.type(screen.getByLabelText('Фамилия'), 'Сина')
    await user.type(screen.getByLabelText('Имя'), 'Джон')
    await user.click(screen.getByRole('checkbox', { name: 'Нет отчества' }))
    await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))
    await user.click(screen.getByRole('button', { name: 'Отмена' }))

    expect(screen.queryByText('Проверьте ваши данные')).not.toBeInTheDocument()
    expect(receivedRequest).toBeNull()
    expect(screen.getByLabelText('Фамилия')).toHaveValue('Сина')
    expect(screen.getByLabelText('Имя')).toHaveValue('Джон')
  })

  it('отправляет регистрацию только после подтверждения ФИО', async () => {
    let receivedRequest: RegisterRequest | null = null
    server.use(
      http.post(COMPLETE_PROFILE_URL, async ({ request }) => {
        receivedRequest = (await request.json()) as RegisterRequest
        return new HttpResponse(null, { status: 200 })
      }),
      http.get(PROFILE_URL, () =>
        HttpResponse.json({
          firstName: 'Джон',
          lastName: 'Сина',
          middleName: 'Сергеевич',
          role: 'CANDIDATE',
          status: 'COMPLETED',
          birthDate: null,
          age: null,
          university: null,
          tokenExpiresAt: '2026-07-03T00:00:00Z',
        }),
      ),
    )

    const { user } = renderRegisterForm()

    await user.type(screen.getByLabelText('Фамилия'), 'Сина')
    await user.type(screen.getByLabelText('Имя'), 'Джон')
    await user.type(screen.getByLabelText('Отчество'), 'Сергеевич')
    await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))

    expect(receivedRequest).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Подтвердить' }))

    await waitFor(() => {
      expect(receivedRequest).toEqual({
        firstName: 'Джон',
        lastName: 'Сина',
        middleName: 'Сергеевич',
      })
    })
  })
})
