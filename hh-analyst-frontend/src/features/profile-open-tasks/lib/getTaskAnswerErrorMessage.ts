import { isAxiosError } from 'axios'

import type { ApiErrorResponse } from '@/shared/api'

export function getTaskAnswerErrorMessage(error: unknown): string {
  if (isAxiosError<ApiErrorResponse>(error) && error.response?.data.message) {
    return error.response.data.message
  }

  return 'Не удалось сохранить ответ. Попробуйте ещё раз.'
}
