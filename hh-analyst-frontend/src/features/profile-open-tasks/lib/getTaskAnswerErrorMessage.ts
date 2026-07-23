import { isAxiosError } from 'axios'

import type { ApiErrorResponse } from '@/shared/api'

export function getTaskAnswerErrorMessage(error: unknown): string {
  if (isAxiosError<ApiErrorResponse>(error)) {
    if (error.response?.data.message) {
      return error.response.data.message
    }
    if (error.response?.status === 400) {
      return 'Ответ нельзя сохранить в текущем статусе.'
    }
    if (error.response?.status === 404) {
      return 'Задание не найдено.'
    }
  }

  return 'Не удалось сохранить ответ. Попробуйте ещё раз.'
}
