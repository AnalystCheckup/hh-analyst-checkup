import { getErrorMessage } from '@/shared/lib/errors'

export function getTaskAnswerErrorMessage(error: unknown): string {
  return getErrorMessage(error, 'Не удалось сохранить ответ. Попробуйте ещё раз.')
}
