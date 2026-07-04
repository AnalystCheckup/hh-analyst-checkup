import { act, renderHook } from '@testing-library/react'
import { server } from '@tests/msw/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useCreateCandidateForm } from '../../model/useCreateCandidateForm'
import { createdCandidateFixture } from '../../testing/fixtures'
import {
  createSendMagicLinksHandler,
  createSendMagicLinksViaFileHandler,
  sendMagicLinksHandler,
  sendMagicLinksViaFileHandler,
} from '../../testing/handlers'

describe('useCreateCandidateForm', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    server.use(sendMagicLinksHandler, sendMagicLinksViaFileHandler)
  })

  it('добавляет валидную почту в список', () => {
    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess: vi.fn() }))

    act(() => {
      result.current.setEmail('TEST@EXAMPLE.COM ')
    })

    act(() => {
      result.current.addEmail()
    })

    expect(result.current.emails).toEqual(['test@example.com'])
    expect(result.current.email).toBe('')
    expect(result.current.error).toBeNull()
  })

  it('показывает ошибку, если почта пустая', () => {
    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess: vi.fn() }))

    act(() => {
      result.current.setEmail('   ')
    })

    act(() => {
      result.current.addEmail()
    })

    expect(result.current.emails).toEqual([])
    expect(result.current.error).toBe('Введите почту абитуриента')
  })

  it('показывает ошибку, если почта невалидная', () => {
    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess: vi.fn() }))

    act(() => {
      result.current.setEmail('wrong-email')
    })

    act(() => {
      result.current.addEmail()
    })

    expect(result.current.emails).toEqual([])
    expect(result.current.error).toBe('Введите корректную почту')
  })

  it('показывает ошибку при дублировании почты', () => {
    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess: vi.fn() }))

    act(() => {
      result.current.setEmail('test@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    act(() => {
      result.current.setEmail('test@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    expect(result.current.emails).toEqual(['test@example.com'])
    expect(result.current.error).toBe('Эта почта уже добавлен')
  })

  it('удаляет почту из списка', () => {
    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess: vi.fn() }))

    act(() => {
      result.current.setEmail('test@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    act(() => {
      result.current.removeEmail('test@example.com')
    })

    expect(result.current.emails).toEqual([])
  })

  it('выбирает файл', () => {
    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess: vi.fn() }))

    const file = new File(['test@example.com'], 'emails.csv', {
      type: 'text/csv',
    })

    act(() => {
      result.current.selectFile(file)
    })

    expect(result.current.selectedFile).toBe(file)
    expect(result.current.error).toBeNull()
  })

  it('очищает выбранный файл', () => {
    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess: vi.fn() }))

    const file = new File(['test@example.com'], 'emails.csv', {
      type: 'text/csv',
    })

    act(() => {
      result.current.selectFile(file)
    })

    act(() => {
      result.current.selectFile(null)
    })

    expect(result.current.selectedFile).toBeNull()
  })

  it('не отправляет форму без почты и файла', async () => {
    const onSuccess = vi.fn()
    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess }))

    await act(async () => {
      await result.current.submit()
    })

    expect(result.current.error).toBe('Добавьте почту или загрузите файл со списком')
    expect(onSuccess).not.toHaveBeenCalled()
  })

  it('успешно отправляет приглашения по списку почт', async () => {
    const onSuccess = vi.fn()
    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess }))

    act(() => {
      result.current.setEmail('test@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    await act(async () => {
      await result.current.submit()
    })

    expect(result.current.emails).toEqual([])
    expect(result.current.selectedFile).toBeNull()
    expect(result.current.error).toBeNull()
    expect(onSuccess).toHaveBeenCalledTimes(1)
    expect(onSuccess).toHaveBeenCalledWith([createdCandidateFixture])
  })

  it('успешно отправляет приглашения через файл', async () => {
    const onSuccess = vi.fn()
    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess }))

    const file = new File(['test@example.com'], 'emails.csv', {
      type: 'text/csv',
    })

    act(() => {
      result.current.selectFile(file)
    })

    await act(async () => {
      await result.current.submit()
    })

    expect(result.current.selectedFile).toBeNull()
    expect(result.current.error).toBeNull()
    expect(onSuccess).toHaveBeenCalledTimes(1)
    expect(onSuccess).toHaveBeenCalledWith([createdCandidateFixture])
  })

  it('завершает отправку, если успешный ответ не содержит список кандидатов', async () => {
    const onSuccess = vi.fn()

    server.use(createSendMagicLinksHandler({ body: null }))

    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess }))

    act(() => {
      result.current.setEmail('test@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    await act(async () => {
      await result.current.submit()
    })

    expect(result.current.isSubmitting).toBe(false)
    expect(result.current.error).toBeNull()
    expect(onSuccess).toHaveBeenCalledWith([])
  })

  it('снимает loading до вызова внешнего onSuccess', async () => {
    const onSuccess = vi.fn(() => {
      throw new Error('Failed to update outer list')
    })

    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess }))

    act(() => {
      result.current.setEmail('test@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    await expect(
      act(async () => {
        await result.current.submit()
      }),
    ).rejects.toThrow('Failed to update outer list')

    expect(result.current.isSubmitting).toBe(false)
  })

  it('показывает ошибку, если отправка почт упала', async () => {
    const onSuccess = vi.fn()

    server.use(createSendMagicLinksHandler({ body: [], status: 500 }))

    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess }))

    act(() => {
      result.current.setEmail('test@example.com')
    })

    act(() => {
      result.current.addEmail()
    })

    await act(async () => {
      await result.current.submit()
    })

    expect(result.current.error).toBe(
      'Не удалось отправить приглашения. Проверьте список и попробуйте еще раз',
    )
    expect(onSuccess).not.toHaveBeenCalled()
  })

  it('показывает ошибку, если отправка файла упала', async () => {
    const onSuccess = vi.fn()

    server.use(createSendMagicLinksViaFileHandler({ body: [], status: 500 }))

    const { result } = renderHook(() => useCreateCandidateForm({ onSuccess }))

    const file = new File(['test@example.com'], 'emails.csv', {
      type: 'text/csv',
    })

    act(() => {
      result.current.selectFile(file)
    })

    await act(async () => {
      await result.current.submit()
    })

    expect(result.current.error).toBe(
      'Не удалось отправить приглашения. Проверьте список и попробуйте еще раз',
    )
    expect(onSuccess).not.toHaveBeenCalled()
  })
})
