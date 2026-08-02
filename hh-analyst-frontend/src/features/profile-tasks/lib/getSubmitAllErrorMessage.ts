import { getErrorMessage } from '@/shared/lib/errors'

export function getSubmitAllErrorMessage(error: unknown): string {
  return getErrorMessage(error, 'Не удалось отправить задания. Попробуйте ещё раз.')
}
