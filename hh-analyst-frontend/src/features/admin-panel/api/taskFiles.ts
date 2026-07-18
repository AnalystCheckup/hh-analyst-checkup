import { createUploadProgressTracker, type UploadTaskFilesOptions } from '../model/uploadProgress'
import type { FileResponse } from '../types'

import { apiRequest, type ApiRequestConfig } from '@/shared/api'
import type { FileId, OpenTaskId } from '@/shared/types/ids'

export async function fetchTaskFiles(taskId: OpenTaskId): Promise<FileResponse[]> {
  return apiRequest<FileResponse[]>({
    method: 'GET',
    url: `/tasks/${taskId.toString()}/files`,
  })
}

export async function uploadTaskFile(
  taskId: OpenTaskId,
  file: File,
  options: UploadTaskFilesOptions = {},
): Promise<FileResponse> {
  const formData = new FormData()
  formData.append('file', file)

  const requestConfig: ApiRequestConfig<FormData> = {
    method: 'POST',
    url: `/admin/tasks/${taskId.toString()}/files`,
    data: formData,
  }

  const onUploadProgress =
    options.onUploadProgress ??
    (options.onProgress
      ? (event) => {
          const total = event.total ?? (file.size > 0 ? file.size : 1)
          const progress =
            typeof event.progress === 'number' ? event.progress * 100 : (event.loaded / total) * 100

          options.onProgress?.(Math.min(100, Math.round(progress)))
        }
      : undefined)

  if (onUploadProgress) {
    requestConfig.onUploadProgress = onUploadProgress
  }

  return apiRequest<FileResponse, FormData>(requestConfig)
}

export async function uploadTaskFiles(
  taskId: OpenTaskId,
  files: File[] = [],
  options: UploadTaskFilesOptions = {},
): Promise<FileResponse[]> {
  if (files.length === 0) {
    return []
  }

  options.onProgress?.(0)

  const trackFileProgress = createUploadProgressTracker(files, options.onProgress)
  const uploadedFiles = await Promise.all(
    files.map((file) =>
      uploadTaskFile(taskId, file, {
        onUploadProgress: trackFileProgress(file),
      }),
    ),
  )

  options.onProgress?.(100)

  return uploadedFiles
}

export async function deleteTaskFiles(taskId: OpenTaskId, fileId: FileId): Promise<void> {
  await apiRequest({
    method: 'DELETE',
    url: `/admin/tasks/${taskId.toString()}/files/${fileId.toString()}`,
  })
}
