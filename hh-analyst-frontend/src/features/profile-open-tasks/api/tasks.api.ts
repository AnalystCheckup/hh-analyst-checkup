import type { TaskDetailFile } from '../types'

import { apiRequest } from '@/shared/api'
import type { AssignmentId, FileId, OpenTaskId } from '@/shared/types/ids'
import { toId } from '@/shared/types/ids'

export type AssignedTaskDto = {
  assignmentId: AssignmentId
  openTaskResponse: {
    id: OpenTaskId
    title: string
    withCoding: boolean
    maxScore: number
  }
}

export async function getAssignedTasks(): Promise<AssignedTaskDto[]> {
  return apiRequest<AssignedTaskDto[]>({ method: 'GET', url: '/tasks/assigned' })
}

type TaskMaterialFileDto = {
  id: FileId
  originalName: string
  contentType: string
  sizeBytes: number
  uploadedAt: string
  url: string
}

export async function getTaskMaterials(taskId: OpenTaskId): Promise<TaskDetailFile[]> {
  const files = await apiRequest<TaskMaterialFileDto[]>({
    method: 'GET',
    url: `/tasks/${taskId.toString()}/files`,
  })

  return files.map((file) => ({
    ...file,
  }))
}

export async function uploadAnswerFile(
  assignmentId: AssignmentId,
  file: File,
): Promise<TaskDetailFile> {
  void assignmentId

  return Promise.resolve({
    id: toId(Date.now(), 'File'),
    originalName: file.name,
    contentType: file.type,
    sizeBytes: file.size,
    uploadedAt: new Date().toISOString(),
    url: URL.createObjectURL(file),
  })
}

export async function deleteAnswerFile(assignmentId: AssignmentId, fileId: FileId): Promise<void> {
  void assignmentId
  void fileId

  return Promise.resolve()
}
