import { act, renderHook, waitFor } from '@testing-library/react'
import { AxiosError, AxiosHeaders } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  answerFileFixture,
  assignedCodeOpenTaskFixture,
  assignedWrittenOpenTaskFixture,
  draftAnswerFixture,
  openTaskIdFixture,
} from '../testing/fixtures'

import { useTaskDetail } from './useTaskDetail'

import { apiRequest } from '@/shared/api'

vi.mock('@/shared/api', () => ({
  apiRequest: vi.fn(),
}))

const mockApiRequest = vi.mocked(apiRequest)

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

function createApiError(status: number, message: string) {
  return new AxiosError('Request failed', String(status), undefined, undefined, {
    status,
    statusText: 'Error',
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
    data: {
      status,
      error: 'Error',
      message,
      path: '',
      fieldErrors: null,
    },
  })
}

describe('useTaskDetail', () => {
  beforeEach(() => {
    mockApiRequest.mockReset()
  })

  it('загружает задание и уже сохранённый черновик', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedWrittenOpenTaskFixture)
      .mockResolvedValueOnce(draftAnswerFixture)

    const { result } = renderHook(() => useTaskDetail(openTaskIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.detail?.description).toBe(
      assignedWrittenOpenTaskFixture.openTaskResponse.conditionText,
    )
    expect(result.current.detail?.materials).toEqual(
      assignedWrittenOpenTaskFixture.openTaskResponse.files,
    )
    expect(result.current.existingFiles).toEqual([answerFileFixture])
    expect(result.current.isReadOnly).toBe(false)
  })

  it('если ответа ещё нет, считает файлы пустыми и не падает', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedWrittenOpenTaskFixture)
      .mockRejectedValueOnce(createNotFoundError())

    const { result } = renderHook(() => useTaskDetail(openTaskIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.existingFiles).toEqual([])
    expect(result.current.detail?.answerId).toBeNull()
  })

  it('показывает локализованный fallback, если загрузка задания не удалась', async () => {
    mockApiRequest.mockRejectedValueOnce(createApiError(500, 'Сервис заданий временно недоступен'))

    const { result } = renderHook(() => useTaskDetail(openTaskIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.detail).toBeNull()
    expect(result.current.error).toBe('Не удалось загрузить задание.')
  })

  it('отправленный ответ переводит форму в режим только чтения', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedWrittenOpenTaskFixture)
      .mockResolvedValueOnce({ ...draftAnswerFixture, status: 'SUBMITTED' })

    const { result } = renderHook(() => useTaskDetail(openTaskIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.isReadOnly).toBe(true)

    act(() => {
      result.current.handleRemoveExistingFile(answerFileFixture.id)
    })
    expect(result.current.hasPendingChanges).toBe(false)
  })

  it('не даёт добавить файл сверх лимита для письменного задания', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedWrittenOpenTaskFixture)
      .mockResolvedValueOnce(draftAnswerFixture)

    const { result } = renderHook(() => useTaskDetail(openTaskIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.handleAddFiles([new File(['x'], 'extra.pdf')])
    })

    expect(result.current.error).toMatch(/не более 1 файла/)
    expect(result.current.stagedFiles).toHaveLength(0)
  })

  it('добавляет валидный файл в stagedFiles', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedCodeOpenTaskFixture)
      .mockRejectedValueOnce(createNotFoundError())

    const { result } = renderHook(() => useTaskDetail(openTaskIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    const newFile = new File(['print(1)'], 'solution.py')

    act(() => {
      result.current.handleAddFiles([newFile])
    })

    expect(result.current.stagedFiles).toEqual([newFile])
    expect(result.current.hasPendingChanges).toBe(true)
  })

  it('handleSave создаёт ответ, если черновика ещё не было', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedCodeOpenTaskFixture)
      .mockRejectedValueOnce(createNotFoundError())
      .mockResolvedValueOnce(draftAnswerFixture)

    const { result } = renderHook(() => useTaskDetail(openTaskIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.handleAddFiles([new File(['print(1)'], 'solution.py')])
    })

    let saved = false

    await act(async () => {
      saved = await result.current.handleSave()
    })

    expect(saved).toBe(true)
    expect(mockApiRequest).toHaveBeenLastCalledWith(
      expect.objectContaining({ method: 'POST', url: '/openTasksAnswers' }),
    )
    expect(result.current.hasPendingChanges).toBe(false)
    expect(result.current.detail?.answerStatus).toBe('DRAFT')
  })

  it('handleSave обновляет ответ, пересобирая уже сохранённый файл', async () => {
    const blob = new Blob(['select 1'])

    mockApiRequest
      .mockResolvedValueOnce(assignedCodeOpenTaskFixture)
      .mockResolvedValueOnce(draftAnswerFixture)
      .mockResolvedValueOnce(blob)
      .mockResolvedValueOnce({ ...draftAnswerFixture, files: [answerFileFixture] })

    const { result } = renderHook(() => useTaskDetail(openTaskIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.handleAddFiles([new File(['print(2)'], 'solution2.py')])
    })

    await act(async () => {
      await result.current.handleSave()
    })

    expect(mockApiRequest).toHaveBeenLastCalledWith(
      expect.objectContaining({ method: 'PUT', url: '/openTasksAnswers' }),
    )
  })

  it('handleSave удаляет ответ целиком, если файлов не осталось', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedWrittenOpenTaskFixture)
      .mockResolvedValueOnce(draftAnswerFixture)
      .mockResolvedValueOnce(undefined)

    const { result } = renderHook(() => useTaskDetail(openTaskIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.handleRemoveExistingFile(answerFileFixture.id)
    })

    await act(async () => {
      await result.current.handleSave()
    })

    expect(mockApiRequest).toHaveBeenLastCalledWith(
      expect.objectContaining({
        method: 'DELETE',
        url: `/openTasksAnswers/${draftAnswerFixture.id.toString()}`,
      }),
    )
    expect(result.current.detail?.answerId).toBeNull()
    expect(result.current.detail?.answerStatus).toBeNull()
  })

  it('показывает текст ошибки, если сохранение не удалось', async () => {
    mockApiRequest
      .mockResolvedValueOnce(assignedCodeOpenTaskFixture)
      .mockRejectedValueOnce(createNotFoundError())
      .mockRejectedValueOnce(
        new AxiosError('Request failed', '400', undefined, undefined, {
          status: 400,
          statusText: 'Bad Request',
          headers: new AxiosHeaders(),
          config: { headers: new AxiosHeaders() },
          data: {
            status: 400,
            error: 'Bad Request',
            message: 'Ответ нельзя обновить',
            path: '',
            fieldErrors: [],
          },
        }),
      )

    const { result } = renderHook(() => useTaskDetail(openTaskIdFixture))

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    act(() => {
      result.current.handleAddFiles([new File(['print(1)'], 'solution.py')])
    })

    await act(async () => {
      const saved = await result.current.handleSave()
      expect(saved).toBe(false)
    })

    expect(result.current.error).toBe('Не удалось сохранить ответ. Попробуйте ещё раз.')
  })
})
