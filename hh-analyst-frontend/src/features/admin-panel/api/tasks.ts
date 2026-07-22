import type { UploadTaskFilesOptions } from '../model/uploadProgress'
import type {
  CreateOpenTaskRequest,
  DetailedTask,
  FileResponse,
  OpenTaskSubmitValues,
  PublishOpenTaskResult,
  Status,
  Task,
} from '../types'

import { uploadTaskFiles } from './taskFiles'

import { apiRequest } from '@/shared/api'
import type { OpenTaskId } from '@/shared/types/ids'

export async function getTasks(status?: Status): Promise<Task[]> {
  const searchParams = new URLSearchParams()

  if (status) {
    searchParams.append('status', status)
  }

  const data: Promise<Task[]> = apiRequest<Task[]>({
    method: 'GET',
    url: `/admin/openTasks${status ? '?' : ''}${searchParams.toString()}`,
  })
  return data
}

export async function getDetailedTask(id: OpenTaskId): Promise<DetailedTask> {
  const data: Promise<DetailedTask> = apiRequest<DetailedTask>({
    method: 'GET',
    url: `/admin/openTasks/${id.toString()}`,
  })
  return data
}

export async function createOpenTask(task: CreateOpenTaskRequest): Promise<DetailedTask> {
  return apiRequest<DetailedTask, CreateOpenTaskRequest>({
    method: 'POST',
    url: '/admin/openTasks',
    data: task,
  })
}

export async function getTaskFiles(taskId: OpenTaskId): Promise<FileResponse[]> {
  return apiRequest<FileResponse[]>({
    method: 'GET',
    url: `/tasks/${taskId.toString()}/files`,
  })
}

export async function publishOpenTask(taskId: OpenTaskId): Promise<DetailedTask> {
  return apiRequest<DetailedTask>({
    method: 'POST',
    url: `/admin/openTasks/${taskId.toString()}/publish`,
  })
}

export async function editOpenTask(
  body: CreateOpenTaskRequest,
  taskId: OpenTaskId,
): Promise<DetailedTask> {
  return apiRequest<DetailedTask>({
    method: 'PUT',
    url: `/admin/openTasks/${taskId.toString()}`,
    data: body,
  })
}

export async function saveOpenTask(task: CreateOpenTaskRequest): Promise<DetailedTask> {
  return createOpenTask(task)
}

export async function saveOpenTaskWithFiles({
  task,
  files = [],
  onProgress,
}: OpenTaskSubmitValues & UploadTaskFilesOptions): Promise<{
  draft: DetailedTask
  files: FileResponse[]
}> {
  const draft = await saveOpenTask(task)
  const uploadedFiles = await uploadTaskFiles(draft.id, files, { onProgress })

  return {
    draft,
    files: uploadedFiles,
  }
}

export async function editOpenTaskWithFiles(
  taskId: OpenTaskId,
  { task, files = [], onProgress }: OpenTaskSubmitValues & UploadTaskFilesOptions,
): Promise<{ task: DetailedTask; files: FileResponse[] }> {
  const updatedTask = await editOpenTask(task, taskId)
  const uploadedFiles = await uploadTaskFiles(taskId, files, { onProgress })

  return {
    task: updatedTask,
    files: uploadedFiles,
  }
}

export async function archiveOpenTask(taskId: OpenTaskId): Promise<DetailedTask> {
  return apiRequest<DetailedTask>({
    method: 'POST',
    url: `/admin/openTasks/${taskId.toString()}/archive`,
  })
}

export async function createAndPublishOpenTask({
  task,
  files = [],
  onProgress,
}: OpenTaskSubmitValues & UploadTaskFilesOptions): Promise<PublishOpenTaskResult> {
  const draft = await createOpenTask(task)
  const uploadedFiles = await uploadTaskFiles(draft.id, files, { onProgress })
  const publishedTask = await publishOpenTask(draft.id)

  return {
    draft,
    files: uploadedFiles,
    publishedTask,
  }
}
