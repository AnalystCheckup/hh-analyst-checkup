import type { AxiosError } from 'axios'

import type { ApiErrorResponse } from '@/shared/api'

export const MAX_FILES = 5
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_EXTENSIONS = ['.pdf', '.docx']

export function hasAllowedExtension(fileName: string): boolean {
  const lowerName = fileName.toLowerCase()
  return ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))
}

export function getFileValidationError(file: File, currentFilesCount: number): string | null {
  if (!hasAllowedExtension(file.name)) {
    return 'Разрешены только файлы формата PDF или DOCX.'
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'Размер файла не должен превышать 5 МБ.'
  }

  if (currentFilesCount >= MAX_FILES) {
    return `Можно загрузить не более ${MAX_FILES.toString()} файлов.`
  }

  return null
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
