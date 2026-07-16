import type { TaskKind } from '../types'

export const MAX_ANSWER_FILES = 5
export const MAX_ANSWER_FILE_SIZE_MB = 20
export const MAX_ANSWER_FILE_SIZE_BYTES = MAX_ANSWER_FILE_SIZE_MB * 1024 * 1024

export const ANSWER_ACCEPTED_EXTENSIONS: Record<TaskKind, string[]> = {
  WRITTEN: ['.pdf', '.docx', '.md'],
  CODE: ['.py', '.ipynb', '.sql', '.md'],
}

export function hasAllowedExtension(fileName: string, kind: TaskKind): boolean {
  const lowerName = fileName.toLowerCase()
  return ANSWER_ACCEPTED_EXTENSIONS[kind].some((ext) => lowerName.endsWith(ext))
}

export function getAnswerFileValidationError(
  file: File,
  kind: TaskKind,
  currentFilesCount: number,
): string | null {
  if (!hasAllowedExtension(file.name, kind)) {
    return `Разрешены только файлы формата ${ANSWER_ACCEPTED_EXTENSIONS[kind].join(', ')}.`
  }

  if (file.size > MAX_ANSWER_FILE_SIZE_BYTES) {
    return `Размер файла не должен превышать ${MAX_ANSWER_FILE_SIZE_MB.toString()} МБ.`
  }

  if (currentFilesCount >= MAX_ANSWER_FILES) {
    return `Можно загрузить не более ${MAX_ANSWER_FILES.toString()} файлов.`
  }

  return null
}
