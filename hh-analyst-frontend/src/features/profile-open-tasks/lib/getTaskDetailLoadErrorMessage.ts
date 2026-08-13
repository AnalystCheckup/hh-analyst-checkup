import { getErrorMessage } from '@/shared/lib/errors'

export function getTaskDetailLoadErrorMessage(error: unknown): string {
  return getErrorMessage(error, 'Не удалось загрузить задание.')
}
