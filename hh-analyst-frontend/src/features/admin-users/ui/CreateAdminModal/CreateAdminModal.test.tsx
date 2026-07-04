import type { KeyboardEvent } from 'react'
import { act, renderHook } from '@testing-library/react'
import { server } from '@tests/msw/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useCreateAdminForm } from '../../model/useCreateAdminForm'
import { createAdminHandler, createCreateAdminHandler } from '../../testing/handlers'

const createKeyboardEvent = (
  key: string,
  preventDefault = vi.fn(),
): KeyboardEvent<HTMLInputElement> =>
  ({
    key,
    preventDefault,
  }) as unknown as KeyboardEvent<HTMLInputElement>

describe('useCreateAdminForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    server.use(createAdminHandler)
  })

  it('добавляет email в список', () => {
    const { result } = renderHook(() =>
      useCreateAdminForm({ onClose: vi.fn(), onSuccess: vi.fn() }),
    )

    act(() => {
      result.current.setEmail('admin@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    expect(result.current.emails).toEqual(['admin@example.com'])
    expect(result.current.email).toBe('')
    expect(result.current.error).toBeNull()
  })

  it('не добавляет пустой email', () => {
    const { result } = renderHook(() =>
      useCreateAdminForm({ onClose: vi.fn(), onSuccess: vi.fn() }),
    )

    act(() => {
      result.current.setEmail('   ')
    })

    act(() => {
      result.current.addEmail()
    })

    expect(result.current.emails).toEqual([])
  })

  it('показывает ошибку при дублировании email', () => {
    const { result } = renderHook(() =>
      useCreateAdminForm({ onClose: vi.fn(), onSuccess: vi.fn() }),
    )

    act(() => {
      result.current.setEmail('admin@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    act(() => {
      result.current.setEmail('admin@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    expect(result.current.emails).toEqual(['admin@example.com'])
    expect(result.current.error).toBe('Этот администратор уже добавлен в список')
  })

  it('удаляет email из списка', () => {
    const { result } = renderHook(() =>
      useCreateAdminForm({ onClose: vi.fn(), onSuccess: vi.fn() }),
    )

    act(() => {
      result.current.setEmail('admin@example.com')
      result.current.addEmail()
    })

    act(() => {
      result.current.removeEmail('admin@example.com')
    })

    expect(result.current.emails).toEqual([])
  })

  it('добавляет email по Enter', () => {
    const { result } = renderHook(() =>
      useCreateAdminForm({ onClose: vi.fn(), onSuccess: vi.fn() }),
    )

    const preventDefault = vi.fn()

    act(() => {
      result.current.setEmail('admin@example.com')
    })

    act(() => {
      result.current.onEmailKeyDown(createKeyboardEvent('Enter', preventDefault))
    })

    expect(preventDefault).toHaveBeenCalledTimes(1)
    expect(result.current.emails).toEqual(['admin@example.com'])
  })

  it('не добавляет email по другой клавише', () => {
    const { result } = renderHook(() =>
      useCreateAdminForm({ onClose: vi.fn(), onSuccess: vi.fn() }),
    )

    const preventDefault = vi.fn()

    act(() => {
      result.current.setEmail('admin@example.com')
    })

    act(() => {
      result.current.onEmailKeyDown(createKeyboardEvent('Escape', preventDefault))
    })

    expect(preventDefault).not.toHaveBeenCalled()
    expect(result.current.emails).toEqual([])
  })

  it('не отправляет форму без email', async () => {
    const onClose = vi.fn()
    const onSuccess = vi.fn()
    const { result } = renderHook(() => useCreateAdminForm({ onClose, onSuccess }))

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(result.current.error).toBe('Добавьте хотя бы один email адрес')
    expect(onClose).not.toHaveBeenCalled()
    expect(onSuccess).not.toHaveBeenCalled()
  })

  it('успешно создает админов и закрывает модалку', async () => {
    const onClose = vi.fn()
    const onSuccess = vi.fn()
    const { result } = renderHook(() => useCreateAdminForm({ onClose, onSuccess }))

    act(() => {
      result.current.setEmail('admin@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(result.current.emails).toEqual([])
    expect(result.current.error).toBeNull()
    expect(onSuccess).toHaveBeenCalledWith(['admin@example.com'])
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('показывает ошибку, если запрос упал', async () => {
    const onClose = vi.fn()
    const onSuccess = vi.fn()

    server.use(createCreateAdminHandler({ status: 500 }))

    const { result } = renderHook(() => useCreateAdminForm({ onClose, onSuccess }))

    act(() => {
      result.current.setEmail('admin@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    await act(async () => {
      await result.current.handleSubmit()
    })

    expect(result.current.error).toBe(
      'Не удалось создать администраторов. Проверьте список и попробуйте еще раз',
    )
    expect(onSuccess).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()
  })
})
