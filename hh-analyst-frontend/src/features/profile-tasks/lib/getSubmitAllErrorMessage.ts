import { isAxiosError } from 'axios'

import type { ApiErrorResponse } from '@/shared/api'

export function getSubmitAllErrorMessage(error: unknown): string {
  if (isAxiosError<ApiErrorResponse>(error)) {
    if (error.response?.data.message) {
      return error.response.data.message
    }
    if (error.response?.status === 403) {
      return 'Нет доступа для отправки заданий.'
    }
    if (error.response?.status === 409) {
      return 'Нет черновиков для отправки.'
    }
  }

  return 'Не удалось отправить задания. Попробуйте ещё раз.'
}
