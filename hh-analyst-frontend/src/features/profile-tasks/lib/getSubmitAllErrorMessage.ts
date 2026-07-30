import { isAxiosError } from 'axios'

import type { ApiErrorResponse } from '@/shared/api'

export function getSubmitAllErrorMessage(error: unknown): string {
  if (isAxiosError<ApiErrorResponse>(error) && error.response?.data.message) {
    return error.response.data.message
  }

  return 'Не удалось отправить задания. Попробуйте ещё раз.'
}
