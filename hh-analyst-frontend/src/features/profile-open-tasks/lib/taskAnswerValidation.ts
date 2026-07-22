import type { TaskDetailFile, TaskKind } from '../types'

import {
  getFileAccept,
  getSubmissionFilePolicy,
  MULTIPART_MAX_FILE_SIZE_BYTES,
  validateFile,
} from '@/shared/lib/files'

export const MAX_ANSWER_FILE_SIZE_MB = 10
export const MAX_ANSWER_FILE_SIZE_BYTES = MULTIPART_MAX_FILE_SIZE_BYTES

export const ANSWER_ACCEPTED_EXTENSIONS: Record<TaskKind, readonly string[]> = {
  WRITTEN: getSubmissionFilePolicy(false).extensions,
  CODE: getSubmissionFilePolicy(true).extensions,
}

export const ANSWER_UPLOAD_HINT: Record<TaskKind, string> = {
  WRITTEN: getSubmissionFilePolicy(false).hint,
  CODE: getSubmissionFilePolicy(true).hint,
}

export const ANSWER_ACCEPT: Record<TaskKind, string> = {
  WRITTEN: getFileAccept(getSubmissionFilePolicy(false)),
  CODE: getFileAccept(getSubmissionFilePolicy(true)),
}

export function hasAllowedExtension(fileName: string, kind: TaskKind): boolean {
  return ANSWER_ACCEPTED_EXTENSIONS[kind].some((ext) => fileName.toLowerCase().endsWith(ext))
}

export function getAnswerFileValidationError(
  file: File,
  kind: TaskKind,
  currentFiles: TaskDetailFile[],
): string | null {
  return validateFile(file, getSubmissionFilePolicy(kind === 'CODE'), currentFiles.length)
}
