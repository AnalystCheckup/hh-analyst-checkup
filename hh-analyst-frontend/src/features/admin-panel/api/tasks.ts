import type { UploadTaskFilesOptions } from '../model/uploadProgress'
import type {
  CreateOpenTaskRequest,
  DetailedTask,
  DetailedTestTask,
  FileResponse,
  OpenTaskFilters,
  OpenTaskSubmitValues,
  PublishOpenTaskResult,
  Task,
  TestTaskFilters,
  TestTaskRequest,
  TestTasksResponse,
} from '../types'

import { uploadTaskFiles } from './taskFiles'

import { apiRequest } from '@/shared/api'
import type { TaskId } from '@/shared/types/ids'

export async function getTasks(filters: OpenTaskFilters = { type: 'OPEN' }): Promise<Task[]> {
  const searchParams = new URLSearchParams()

  if (filters.title) {
    searchParams.set('title', filters.title)
  }
  if (filters.status) {
    searchParams.set('status', filters.status)
  }
  if (filters.maxScoreFrom !== undefined) {
    searchParams.set('maxScoreFrom', filters.maxScoreFrom.toString())
  }
  if (filters.withCoding !== undefined) {
    searchParams.set('withCoding', filters.withCoding.toString())
  }
  if (filters.sortDirection) {
    searchParams.set('sortDirection', filters.sortDirection)
  }

  const query = searchParams.toString()

  const data: Promise<Task[]> = apiRequest<Task[]>({
    method: 'GET',
    url: `/admin/openTasks${query ? `?${query}` : ''}`,
  })
  return data
}

export async function getDetailedTask(id: TaskId): Promise<DetailedTask> {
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

export async function getTaskFiles(taskId: TaskId): Promise<FileResponse[]> {
  return apiRequest<FileResponse[]>({
    method: 'GET',
    url: `/tasks/${taskId.toString()}/files`,
  })
}

export async function publishOpenTask(taskId: TaskId): Promise<DetailedTask> {
  return apiRequest<DetailedTask>({
    method: 'POST',
    url: `/admin/openTasks/${taskId.toString()}/publish`,
  })
}

export async function editOpenTask(
  body: CreateOpenTaskRequest,
  taskId: TaskId,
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
  taskId: TaskId,
  { task, files = [], onProgress }: OpenTaskSubmitValues & UploadTaskFilesOptions,
): Promise<{ task: DetailedTask; files: FileResponse[] }> {
  const updatedTask = await editOpenTask(task, taskId)
  const uploadedFiles = await uploadTaskFiles(taskId, files, { onProgress })

  return {
    task: updatedTask,
    files: uploadedFiles,
  }
}

export async function archiveOpenTask(taskId: TaskId): Promise<DetailedTask> {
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

export async function getDetailedTestTask(taskId: TaskId): Promise<DetailedTestTask> {
  return apiRequest<DetailedTestTask>({
    method: 'GET',
    url: `/admin/testTasks/${taskId.toString()}`,
  })
}

export async function updateDetailedTestTask(
  taskId: TaskId,
  task: TestTaskRequest,
): Promise<DetailedTestTask> {
  return apiRequest<DetailedTestTask, TestTaskRequest>({
    method: 'PUT',
    url: `/admin/testTasks/${taskId.toString()}`,
    data: task,
  })
}

export async function getTestTasks(
  filters: TestTaskFilters = { type: 'MCQ' },
): Promise<TestTasksResponse['tasks']> {
  const searchParams = new URLSearchParams()

  if (filters.title) {
    searchParams.set('title', filters.title)
  }
  if (filters.status) {
    searchParams.set('status', filters.status)
  }
  if (filters.maxScoreFrom !== undefined) {
    searchParams.set('scoreFrom', filters.maxScoreFrom.toString())
  }
  if (filters.isMultiple !== undefined) {
    searchParams.set('isMultiple', filters.isMultiple.toString())
  }
  if (filters.sortDirection) {
    searchParams.set('sortDirection', filters.sortDirection)
  }

  const query = searchParams.toString()
  const response = await apiRequest<TestTasksResponse>({
    method: 'GET',
    url: `/admin/testTasks${query ? `?${query}` : ''}`,
  })

  return response.tasks
}

export async function createDetailedTestTask(task: TestTaskRequest): Promise<DetailedTestTask> {
  return apiRequest<DetailedTestTask, TestTaskRequest>({
    method: 'POST',
    url: `/admin/testTasks`,
    data: task,
  })
}

export async function publishTestTask(taskId: TaskId): Promise<DetailedTestTask> {
  return apiRequest<DetailedTestTask>({
    method: 'POST',
    url: `/admin/testTasks/${taskId.toString()}/publish`,
  })
}

export async function archiveTestTask(taskId: TaskId): Promise<DetailedTestTask> {
  return apiRequest<DetailedTestTask>({
    method: 'POST',
    url: `/admin/testTasks/${taskId.toString()}/archive`,
  })
}
