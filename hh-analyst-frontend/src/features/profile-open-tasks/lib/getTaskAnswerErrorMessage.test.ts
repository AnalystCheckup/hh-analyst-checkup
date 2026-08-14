import { AxiosError, AxiosHeaders } from 'axios'
import { describe, expect, it } from 'vitest'

import { getTaskAnswerErrorMessage } from './getTaskAnswerErrorMessage'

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

describe('getTaskAnswerErrorMessage', () => {
  it('возвращает локализованный fallback вместо сообщения от бэка', () => {
    const error = createAxiosError(400, {
      status: 400,
      error: 'Bad Request',
      message: 'Ответ нельзя обновить',
      path: '/openTasksAnswers',
      fieldErrors: [],
    })

    expect(getTaskAnswerErrorMessage(error)).toBe('Не удалось сохранить ответ. Попробуйте ещё раз.')
  })

  it('возвращает общий текст, если это не ошибка axios', () => {
    expect(getTaskAnswerErrorMessage(new Error('boom'))).toBe(
      'Не удалось сохранить ответ. Попробуйте ещё раз.',
    )
  })

  it('возвращает общий текст, если у ответа нет message', () => {
    const error = createAxiosError(500, {
      status: 500,
      error: 'Internal Server Error',
      message: '',
      path: '/openTasksAnswers',
      fieldErrors: [],
    })

    expect(getTaskAnswerErrorMessage(error)).toBe('Не удалось сохранить ответ. Попробуйте ещё раз.')
  })
})
