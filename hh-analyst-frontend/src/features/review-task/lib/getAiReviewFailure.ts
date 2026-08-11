import { isAxiosError } from 'axios'

import type { ApiErrorResponse } from '@/shared/api'

export type AiReviewFailure = {
  kind: 'already-running' | 'not-possible' | 'unavailable' | 'error'
  message: string
}

const FALLBACK_MESSAGE_BY_STATUS: Partial<Record<number, string>> = {
  401: 'Сессия истекла. Войдите снова, чтобы запросить AI-ревью.',
  403: 'Недостаточно прав для запуска AI-ревью.',
  404: 'Ответ не найден. Обновите страницу и попробуйте снова.',
  409: 'Проверка уже выполняется. Подождём результат ещё несколько секунд.',
  422: 'Этот ответ нельзя проверить автоматически. Оцените его вручную.',
  503: 'AI-сервис временно недоступен. Попробуйте повторить позже.',
}

export function getAiReviewFailure(error: unknown): AiReviewFailure {
  if (!isAxiosError<ApiErrorResponse>(error)) {
    return {
      kind: 'error',
      message: 'Не удалось получить AI-ревью. Проверьте соединение и попробуйте снова.',
    }
  }

  const status = error.response?.status
  const rawResponseMessage = error.response?.data.message.trim()
  const responseMessage = rawResponseMessage === '' ? undefined : rawResponseMessage
  const fallbackMessage = status === undefined ? undefined : FALLBACK_MESSAGE_BY_STATUS[status]
  const message =
    responseMessage ?? fallbackMessage ?? 'Не удалось получить AI-ревью. Попробуйте снова.'

  if (status === 409) {
    return { kind: 'already-running', message }
  }

  if (status === 422) {
    return { kind: 'not-possible', message }
  }

  if (status === 503) {
    return { kind: 'unavailable', message }
  }

  return { kind: 'error', message }
}
