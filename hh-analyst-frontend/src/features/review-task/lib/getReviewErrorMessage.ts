import { isAxiosError } from 'axios'

import type { ApiErrorResponse } from '@/shared/api'

export function getReviewErrorMessage(error: unknown): string {
  if (isAxiosError<ApiErrorResponse>(error)) {
    if (error.response?.data.message) {
      return error.response.data.message
    }
    if (error.response?.status === 400) {
      return 'Пользователь с таким ID не является кандидатом.'
    }
    if (error.response?.status === 404) {
      return 'Кандидат с таким ID не найден.'
    }
  }

  return 'Не удалось выполнить запрос. Попробуйте ещё раз.'
}
