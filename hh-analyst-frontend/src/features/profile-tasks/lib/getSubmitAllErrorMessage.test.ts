import { AxiosError, AxiosHeaders } from 'axios'
import { describe, expect, it } from 'vitest'

import { getSubmitAllErrorMessage } from './getSubmitAllErrorMessage'

import type { ApiErrorResponse } from '@/shared/api'

function createAxiosError(status: number, data: ApiErrorResponse): AxiosError<ApiErrorResponse> {
  return new AxiosError('Request failed', String(status), undefined, undefined, {
    status,
    statusText: 'Error',
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
    data,
  })
}

describe('getSubmitAllErrorMessage', () => {
  it('возвращает локализованный fallback вместо сообщения от бэка', () => {
    const error = createAxiosError(409, {
      status: 409,
      error: 'Conflict',
      message: 'Нет черновиков для отправки',
      path: '/openTasksAnswers/submit',
      fieldErrors: [],
    })

    expect(getSubmitAllErrorMessage(error)).toBe(
      'Не удалось отправить задания. Попробуйте ещё раз.',
    )
  })

  it('возвращает общий текст, если это не ошибка axios', () => {
    expect(getSubmitAllErrorMessage(new Error('boom'))).toBe(
      'Не удалось отправить задания. Попробуйте ещё раз.',
    )
  })

  it('возвращает общий текст, если у ответа нет message', () => {
    const error = createAxiosError(500, {
      status: 500,
      error: 'Internal Server Error',
      message: '',
      path: '/openTasksAnswers/submit',
      fieldErrors: [],
    })

    expect(getSubmitAllErrorMessage(error)).toBe(
      'Не удалось отправить задания. Попробуйте ещё раз.',
    )
  })
})
