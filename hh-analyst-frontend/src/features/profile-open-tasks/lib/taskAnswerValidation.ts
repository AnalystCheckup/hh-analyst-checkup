import type { TaskDetailFile, TaskKind } from '../types'

export const MAX_ANSWER_FILE_SIZE_MB = 10
export const MAX_ANSWER_FILE_SIZE_BYTES = MAX_ANSWER_FILE_SIZE_MB * 1024 * 1024

const PDF_EXTENSION = '.pdf'
const CODE_EXTENSIONS = ['.py', '.ipynb', '.sql']

export const MAX_PDF_FILES = 1
export const MAX_CODE_FILES = 2

export const ANSWER_ACCEPTED_EXTENSIONS: Record<TaskKind, string[]> = {
  WRITTEN: [PDF_EXTENSION],
  CODE: [PDF_EXTENSION, ...CODE_EXTENSIONS],
}

export const ANSWER_UPLOAD_HINT: Record<TaskKind, string> = {
  WRITTEN: `PDF, до ${MAX_ANSWER_FILE_SIZE_MB.toString()} МБ`,
  CODE: `1 PDF и до ${MAX_CODE_FILES.toString()} файлов с кодом (PY, IPYNB, SQL), до ${MAX_ANSWER_FILE_SIZE_MB.toString()} МБ`,
}

function isPdfFile(fileName: string): boolean {
  return fileName.toLowerCase().endsWith(PDF_EXTENSION)
}

function isCodeFile(fileName: string): boolean {
  return CODE_EXTENSIONS.some((ext) => fileName.toLowerCase().endsWith(ext))
}

export function hasAllowedExtension(fileName: string, kind: TaskKind): boolean {
  return ANSWER_ACCEPTED_EXTENSIONS[kind].some((ext) => fileName.toLowerCase().endsWith(ext))
}

export function getAnswerFileValidationError(
  file: File,
  kind: TaskKind,
  currentFiles: TaskDetailFile[],
): string | null {
  if (!hasAllowedExtension(file.name, kind)) {
    return `Разрешены только файлы формата ${ANSWER_ACCEPTED_EXTENSIONS[kind].join(', ')}.`
  }

  if (file.size > MAX_ANSWER_FILE_SIZE_BYTES) {
    return `Размер файла не должен превышать ${MAX_ANSWER_FILE_SIZE_MB.toString()} МБ.`
  }

  if (isPdfFile(file.name)) {
    const pdfCount = currentFiles.filter((existing) => isPdfFile(existing.name)).length

    if (pdfCount >= MAX_PDF_FILES) {
      return `Можно загрузить не более ${MAX_PDF_FILES.toString()} файла формата PDF.`
    }

    return null
  }

  if (isCodeFile(file.name)) {
    const codeCount = currentFiles.filter((existing) => isCodeFile(existing.name)).length

    if (codeCount >= MAX_CODE_FILES) {
      return `Можно загрузить не более ${MAX_CODE_FILES.toString()} файлов с кодом.`
    }

    return null
  }

  return null
}
