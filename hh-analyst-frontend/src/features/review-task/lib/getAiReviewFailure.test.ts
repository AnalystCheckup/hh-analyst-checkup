import { describe, expect, it } from 'vitest'

import { getAiReviewFailure } from './getAiReviewFailure'

const createApiError = (status: number, message = '') => ({
  isAxiosError: true,
  response: {
    status,
    data: {
      status,
      error: '',
      message,
      path: '/api/admin/openTaskAiReviews/101',
      fieldErrors: null,
    },
  },
})

describe('getAiReviewFailure', () => {
  it.each([
    [409, 'already-running'],
    [422, 'not-possible'],
    [503, 'unavailable'],
    [401, 'error'],
    [403, 'error'],
    [404, 'error'],
    [500, 'error'],
  ] as const)('сопоставляет статус %s с состоянием %s', (status, kind) => {
    expect(getAiReviewFailure(createApiError(status)).kind).toBe(kind)
  })

  it('показывает сообщение бэкенда, если оно пришло', () => {
    expect(getAiReviewFailure(createApiError(422, 'В ответе нет файлов')).message).toBe(
      'В ответе нет файлов',
    )
  })

  it('использует понятный fallback для каждого документированного статуса', () => {
    expect(getAiReviewFailure(createApiError(403)).message).toBe(
      'Недостаточно прав для запуска AI-ревью.',
    )
    expect(getAiReviewFailure(createApiError(404)).message).toBe(
      'Ответ не найден. Обновите страницу и попробуйте снова.',
    )
    expect(getAiReviewFailure(createApiError(503)).message).toBe(
      'AI-сервис временно недоступен. Попробуйте повторить позже.',
    )
  })

  it('обрабатывает сетевую ошибку без ответа', () => {
    expect(getAiReviewFailure({ isAxiosError: true })).toEqual({
      kind: 'error',
      message: 'Не удалось получить AI-ревью. Попробуйте снова.',
    })
  })
})
