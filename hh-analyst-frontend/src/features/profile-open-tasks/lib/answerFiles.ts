import type { AnswerFile } from '../types'

import { apiRequest } from '@/shared/api'
import { getErrorMessage } from '@/shared/lib/errors'

export const getStagedFileKey = (file: File): string =>
  `${file.name}-${file.size.toString()}-${file.lastModified.toString()}`

export const mergeStagedFiles = (currentFiles: File[], nextFiles: File[]): File[] => {
  const currentFileKeys = new Set(currentFiles.map(getStagedFileKey))

  return [
    ...currentFiles,
    ...nextFiles.filter((file) => !currentFileKeys.has(getStagedFileKey(file))),
  ]
}

export async function toUploadableFile(answerFile: AnswerFile): Promise<File> {
  try {
    const blob = await apiRequest<Blob>({
      method: 'GET',
      url: answerFile.url,
      responseType: 'blob',
    })

    return new File([blob], answerFile.originalName, { type: blob.type })
  } catch (requestError) {
    throw new Error(
      getErrorMessage(requestError, `Не удалось скачать файл ${answerFile.originalName}`),
    )
  }
}
