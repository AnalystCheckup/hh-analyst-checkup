import type { AxiosError } from 'axios'

import type { ApiErrorResponse } from '@/shared/api'
import { CV_FILE_POLICY, validateFile } from '@/shared/lib/files'

export const MAX_FILES = CV_FILE_POLICY.maxFiles ?? 5
export const MAX_FILE_SIZE_BYTES = CV_FILE_POLICY.maxFileSizeBytes

export function hasAllowedExtension(fileName: string): boolean {
  return CV_FILE_POLICY.extensions.some((extension) => fileName.toLowerCase().endsWith(extension))
}

export function getFileValidationError(file: File, currentFilesCount: number): string | null {
  return validateFile(file, CV_FILE_POLICY, currentFilesCount)
}

export function getUploadErrorMessage(err: unknown): string {
  const status = (err as AxiosError<ApiErrorResponse>).response?.status

  if (status === 409) {
    return `Можно загрузить не более ${MAX_FILES.toString()} файлов.`
  }
  if (status === 413) {
    return 'Размер файла не должен превышать 5 МБ.'
  }
  if (status === 400) {
    return 'Невалидный формат или размер файла.'
  }
  return 'Не удалось загрузить файл. Попробуйте ещё раз.'
}
