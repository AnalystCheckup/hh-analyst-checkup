import { AxiosError, AxiosHeaders } from 'axios'
import { describe, expect, it } from 'vitest'

import type { ApiErrorResponse } from '../../api'

import {
  getApiErrorMessage,
  getErrorMessage,
  getFieldErrors,
  isStatus,
  normalizeApiError,
} from './api-error'

function createAxiosError(status: number, data: ApiErrorResponse): AxiosError<ApiErrorResponse> {
  return new AxiosError('Request failed', String(status), undefined, undefined, {
    status,
    statusText: data.error,
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
    data,
  })
}

describe('api-error', () => {
  it('не показывает техническое backend-сообщение пользователю', () => {
    const error = createAxiosError(409, {
      status: 409,
      error: 'Conflict',
      message: 'Ответ уже отправлен',
      path: '/openTasksAnswers',
      fieldErrors: null,
    })

    expect(getErrorMessage(error, 'Ответ уже был отправлен.')).toBe('Ответ уже был отправлен.')
    expect(getApiErrorMessage(error)).toBe('Ответ уже отправлен')
    expect(isStatus(error, 409)).toBe(true)
  })

  it('нормализует fieldErrors в массив', () => {
    const error = {
      status: 400,
      error: 'Bad Request',
      message: 'Request validation failed',
      path: '/profile',
      fieldErrors: [{ field: 'firstName', message: 'Имя обязательно' }],
    }

    expect(getFieldErrors(error)).toEqual([{ field: 'firstName', message: 'Имя обязательно' }])
    expect(getErrorMessage(error, 'Проверьте заполненные поля.')).toBe(
      'Проверьте заполненные поля.',
    )
  })

  it('отличает network error от неизвестной ошибки', () => {
    const networkError = new AxiosError('Network Error')
    const unknownError = new Error('boom')

    expect(normalizeApiError(networkError, 'Нет соединения').isNetworkError).toBe(true)
    expect(normalizeApiError(unknownError, 'Что-то пошло не так').isNetworkError).toBe(false)
  })

  it('распознаёт сетевую ошибку из RTK Query по нулевому статусу', () => {
    const error = {
      status: 0,
      error: 'Unknown error',
      message: '',
      path: '/profile',
      fieldErrors: null,
    }

    expect(normalizeApiError(error, 'Не удалось связаться с сервером.')).toMatchObject({
      message: 'Не удалось связаться с сервером.',
      isNetworkError: true,
    })
  })

  it('для Axios использует фактический HTTP-статус, даже если статус в теле некорректен', () => {
    const error = createAxiosError(404, {
      status: 0,
      error: 'Not Found',
      message: 'Ответ не найден',
      path: '/answers/1',
      fieldErrors: null,
    })

    expect(isStatus(error, 404)).toBe(true)
    expect(normalizeApiError(error, 'Ответ не найден')).toMatchObject({
      status: 404,
      isNetworkError: false,
    })
  })

  it('выставляет флаги по статусам', () => {
    expect(
      normalizeApiError(
        {
          status: 401,
          error: 'Unauthorized',
          message: 'Authentication required',
          path: '/profile',
          fieldErrors: null,
        },
        'Fallback',
      ).isAuthError,
    ).toBe(true)

    expect(
      normalizeApiError(
        {
          status: 403,
          error: 'Forbidden',
          message: 'Access denied',
          path: '/admin',
          fieldErrors: null,
        },
        'Fallback',
      ).isAccessError,
    ).toBe(true)

    expect(
      normalizeApiError(
        {
          status: 500,
          error: 'Internal Server Error',
          message: 'Server error',
          path: '/tasks',
          fieldErrors: null,
        },
        'Fallback',
      ).isServerError,
    ).toBe(true)
  })
})
