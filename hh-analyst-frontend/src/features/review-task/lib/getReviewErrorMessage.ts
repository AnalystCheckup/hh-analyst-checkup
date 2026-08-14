import { getErrorMessage } from '@/shared/lib/errors'

export function getReviewErrorMessage(error: unknown): string {
  return getErrorMessage(error, 'Не удалось выполнить запрос. Попробуйте ещё раз.')
}
