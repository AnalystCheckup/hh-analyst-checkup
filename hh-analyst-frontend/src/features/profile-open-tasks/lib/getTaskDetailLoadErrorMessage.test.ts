import { AxiosError, AxiosHeaders } from 'axios'
import { describe, expect, it } from 'vitest'

import { getTaskDetailLoadErrorMessage } from './getTaskDetailLoadErrorMessage'

import type { ApiErrorResponse } from '@/shared/api'

function createAxiosError(status: number, data: ApiErrorResponse): AxiosError<ApiErrorResponse> {
  return new AxiosError('Request failed', String(status), undefined, undefined, {
    status,
    statusText: data.error,
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
    data,
  })
}

describe('getTaskDetailLoadErrorMessage', () => {
  it('возвращает локализованный fallback вместо backend-сообщения', () => {
    const error = createAxiosError(404, {
      status: 404,
      error: 'Not Found',
      message: 'Задание не найдено',
      path: '/tasks/assigned/openTasks/1',
      fieldErrors: null,
    })

    expect(getTaskDetailLoadErrorMessage(error)).toBe('Не удалось загрузить задание.')
  })

  it('возвращает fallback для неизвестной ошибки', () => {
    expect(getTaskDetailLoadErrorMessage(new Error('boom'))).toBe('Не удалось загрузить задание.')
  })
})
