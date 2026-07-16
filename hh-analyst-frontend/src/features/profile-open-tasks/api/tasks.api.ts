import type { TaskDetailFile } from '../types'

import { apiRequest } from '@/shared/api'

export type AssignedTaskDto = {
  assignmentId: number
  openTaskResponse: {
    id: number
    title: string
    withCoding: boolean
    maxScore: number
  }
}

export async function getAssignedTasks(): Promise<AssignedTaskDto[]> {
  return apiRequest<AssignedTaskDto[]>({ method: 'GET', url: '/tasks/assigned' })
}

type TaskMaterialFileDto = {
  id: number
  originalName: string
  contentType: string
  sizeBytes: number
  uploadedAt: string
  url: string
}

export async function getTaskMaterials(taskId: number): Promise<TaskDetailFile[]> {
  const files = await apiRequest<TaskMaterialFileDto[]>({
    method: 'GET',
    url: `/tasks/${taskId.toString()}/files`,
  })

  return files.map((file) => ({
    id: file.id,
    name: file.originalName,
    sizeBytes: file.sizeBytes,
    url: file.url,
  }))
}

export async function uploadAnswerFile(assignmentId: number, file: File): Promise<TaskDetailFile> {
  void assignmentId

  return Promise.resolve({
    id: Date.now(),
    name: file.name,
    sizeBytes: file.size,
    url: URL.createObjectURL(file),
  })
}

export async function deleteAnswerFile(assignmentId: number, fileId: number): Promise<void> {
  void assignmentId
  void fileId

  return Promise.resolve()
}
