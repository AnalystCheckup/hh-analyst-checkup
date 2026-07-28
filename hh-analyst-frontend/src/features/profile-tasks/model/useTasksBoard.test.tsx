import type { ReactNode } from 'react'
import { Provider } from 'react-redux'
import { act, renderHook, waitFor } from '@testing-library/react'
import { AxiosError, AxiosHeaders } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { assignedTasksFixture } from '../testing/fixtures'

import { useTasksBoard } from './useTasksBoard'

import { store } from '@/app/store'
import { clearSession, setSessionUser } from '@/entities/session'
import { apiRequest } from '@/shared/api'

vi.mock('@/shared/api', () => ({
  apiRequest: vi.fn(),
}))

const mockApiRequest = vi.mocked(apiRequest)

function wrapper({ children }: { children: ReactNode }) {
  return <Provider store={store}>{children}</Provider>
}

function createNotFoundError() {
  return new AxiosError('Request failed', '404', undefined, undefined, {
    status: 404,
    statusText: 'Not Found',
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
    data: {
      status: 404,
      error: 'Not Found',
      message: 'Ответ не найден',
      path: '',
      fieldErrors: [],
    },
  })
}

function createConflictError(message: string) {
  return new AxiosError('Request failed', '409', undefined, undefined, {
    status: 409,
    statusText: 'Conflict',
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
    data: { status: 409, error: 'Conflict', message, path: '', fieldErrors: [] },
  })
}

describe('useTasksBoard', () => {
  beforeEach(() => {
    mockApiRequest.mockReset()
    store.dispatch(
      setSessionUser({
        role: 'CANDIDATE',
        status: 'COMPLETED',
        firstName: 'Анна',
        lastName: 'Петрова',
        tokenExpiresAt: '2026-07-11T23:59:00+03:00',
      }),
    )
  })

  afterEach(() => {
    store.dispatch(clearSession())
  })

  it('загружает список заданий и вычисляет статус по ответам', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedTasksFixture)
      .mockResolvedValueOnce({ status: 'DRAFT' })
      .mockRejectedValueOnce(createNotFoundError())

    const { result } = renderHook(() => useTasksBoard(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.totalCount).toBe(2)
    expect(result.current.completedCount).toBe(1)
    expect(result.current.tasks[0]?.status).toBe('IN_PROGRESS')
    expect(result.current.tasks[1]?.status).toBe('NOT_STARTED')
  })

  it('берёт дедлайн из tokenExpiresAt текущей сессии', async () => {
    mockApiRequest.mockResolvedValueOnce(assignedTasksFixture).mockResolvedValue({
      status: 'DRAFT',
    })

    const { result } = renderHook(() => useTasksBoard(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.deadline).toBe('2026-07-11T23:59:00+03:00')
  })

  it('показывает кнопку отправки, пока кандидат ещё ничего не сдавал', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedTasksFixture)
      .mockRejectedValue(createNotFoundError())

    const { result } = renderHook(() => useTasksBoard(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.canShowSubmitButton).toBe(true)
  })

  it('прячет кнопку отправки, если черновиков больше нет, но что-то уже отправлено', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedTasksFixture)
      .mockResolvedValueOnce({ status: 'SUBMITTED' })
      .mockRejectedValueOnce(createNotFoundError())

    const { result } = renderHook(() => useTasksBoard(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.canShowSubmitButton).toBe(false)
  })

  it('открывает диалог подтверждения, если выполнены все задания', async () => {
    mockApiRequest.mockResolvedValueOnce(assignedTasksFixture).mockResolvedValue({
      status: 'DRAFT',
    })

    const { result } = renderHook(() => useTasksBoard(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.openSubmitDialog()
    })

    expect(result.current.dialogStage).toBe('confirm')
  })

  it('открывает диалог с предупреждением, если выполнены не все задания', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedTasksFixture)
      .mockResolvedValueOnce({ status: 'DRAFT' })
      .mockRejectedValueOnce(createNotFoundError())

    const { result } = renderHook(() => useTasksBoard(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.openSubmitDialog()
    })

    expect(result.current.dialogStage).toBe('incomplete')
  })

  it('успешно отправляет ответы, перезагружает задания и показывает success', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedTasksFixture)
      .mockResolvedValueOnce({ status: 'DRAFT' })
      .mockResolvedValueOnce({ status: 'DRAFT' })
      .mockResolvedValueOnce(undefined) // submitAllAnswers
      .mockResolvedValueOnce(assignedTasksFixture) // повторная загрузка
      .mockResolvedValueOnce({ status: 'SUBMITTED' })
      .mockResolvedValueOnce({ status: 'SUBMITTED' })

    const { result } = renderHook(() => useTasksBoard(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.handleConfirmSubmit()
    })

    await waitFor(() => {
      expect(result.current.dialogStage).toBe('success')
    })

    expect(result.current.tasks.every((task) => task.status === 'SUBMITTED')).toBe(true)
  })

  it('показывает ошибку отправки и не закрывает диалог', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedTasksFixture)
      .mockResolvedValueOnce({ status: 'DRAFT' })
      .mockResolvedValueOnce({ status: 'DRAFT' })
      .mockRejectedValueOnce(createConflictError('Нет черновиков для отправки'))

    const { result } = renderHook(() => useTasksBoard(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.openSubmitDialog()
    })

    act(() => {
      result.current.handleConfirmSubmit()
    })

    await waitFor(() => {
      expect(result.current.submitError).toBe('Нет черновиков для отправки')
    })

    expect(result.current.dialogStage).not.toBe('success')
  })

  it('закрывает диалог по отмене', async () => {
    mockApiRequest.mockResolvedValueOnce(assignedTasksFixture).mockResolvedValue({
      status: 'DRAFT',
    })

    const { result } = renderHook(() => useTasksBoard(), { wrapper })

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.openSubmitDialog()
    })
    expect(result.current.dialogStage).not.toBeNull()

    act(() => {
      result.current.closeSubmitDialog()
    })
    expect(result.current.dialogStage).toBeNull()
  })
})
