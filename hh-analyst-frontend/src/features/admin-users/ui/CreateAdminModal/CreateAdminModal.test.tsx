import { act, renderHook } from '@testing-library/react'
import { server } from '@tests/msw/server'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useCreateAdminForm } from '../../model/useCreateAdminForm'
import { createdAdminFixture } from '../../testing/fixtures'
import { createAdminHandler, createCreateAdminHandler } from '../../testing/handlers'

const renderAdminForm = (onClose = vi.fn(), onSuccess = vi.fn()) =>
  renderHook(() => useCreateAdminForm({ onClose, onSuccess }))

const fillValidForm = (result: ReturnType<typeof renderAdminForm>['result']) => {
  act(() => {
    result.current.setEmail(' ADMIN@EXAMPLE.COM ')
    result.current.setFirstName(' Иван ')
    result.current.setLastName(' Иванов ')
    result.current.setPassword('password')
  })
}

describe('useCreateAdminForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    server.use(createAdminHandler)
  })

  it('не отправляет незаполненную форму', async () => {
    const onClose = vi.fn()
    const onSuccess = vi.fn()
    const { result } = renderAdminForm(onClose, onSuccess)

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(result.current.error).toBe('Введите почту администратора')
    expect(onClose).not.toHaveBeenCalled()
    expect(onSuccess).not.toHaveBeenCalled()
  })

  it('отправляет новый контракт API и возвращает созданного администратора', async () => {
    const onClose = vi.fn()
    const onSuccess = vi.fn()
    let requestBody: unknown

    server.use(
      http.post('*/admin/users', async ({ request }) => {
        requestBody = await request.json()
        return HttpResponse.json(createdAdminFixture, { status: 201 })
      }),
    )

    const { result } = renderAdminForm(onClose, onSuccess)
    fillValidForm(result)

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(requestBody).toEqual({
      email: 'admin@example.com',
      firstName: 'Иван',
      lastName: 'Иванов',
      password: 'password',
    })
    expect(onSuccess).toHaveBeenCalledWith(createdAdminFixture)
    expect(onClose).toHaveBeenCalledOnce()
    expect(result.current.email).toBe('')
    expect(result.current.firstName).toBe('')
    expect(result.current.lastName).toBe('')
    expect(result.current.password).toBe('')
  })

  it('показывает понятную ошибку при конфликте email', async () => {
    server.use(createCreateAdminHandler({ body: null, status: 409 }))
    const { result } = renderAdminForm()
    fillValidForm(result)

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(result.current.error).toBe('Пользователь с такой почтой уже существует')
  })

  it('показывает общую ошибку при сбое API', async () => {
    server.use(createCreateAdminHandler({ body: null, status: 500 }))
    const { result } = renderAdminForm()
    fillValidForm(result)

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(result.current.error).toBe(
      'Не удалось создать администратора. Проверьте данные и попробуйте ещё раз',
    )
  })
})
