import { isAxiosError } from 'axios'

import type { AnswerFile, AnswerStatus } from '../types'

import { apiRequest } from '@/shared/api'
import type { AnswerId, AssignmentId, FileId, OpenTaskId } from '@/shared/types/ids'

type TaskMaterialFileDto = {
  id: FileId
  originalName: string
  contentType: string
  sizeBytes: number
  uploadedAt: string
  url: string
}

export type AssignedOpenTaskDetailDto = {
  assignmentId: AssignmentId
  openTaskResponse: {
    id: OpenTaskId
    title: string
    conditionText: string
    withCoding: boolean
    maxScore: number
    files: TaskMaterialFileDto[]
  }
}

export async function getAssignedOpenTask(
  openTaskId: OpenTaskId,
): Promise<AssignedOpenTaskDetailDto> {
  return apiRequest<AssignedOpenTaskDetailDto>({
    method: 'GET',
    url: `/tasks/assigned/openTasks/${openTaskId.toString()}`,
  })
}

export type OpenTaskAnswerDto = {
  id: AnswerId
  assignmentId: AssignmentId
  files: AnswerFile[]
  status: AnswerStatus
  createdAt: string
  updatedAt: string
}

function buildAnswerFormData(assignmentId: AssignmentId, files: readonly File[]): FormData {
  const formData = new FormData()
  formData.append('assignmentId', assignmentId.toString())
  files.forEach((file) => {
    formData.append('files', file)
  })

  return formData
}

export async function getAnswerByAssignment(
  assignmentId: AssignmentId,
): Promise<OpenTaskAnswerDto | null> {
  try {
    return await apiRequest<OpenTaskAnswerDto>({
      method: 'GET',
      url: `/openTasksAnswers/assignment/${assignmentId.toString()}`,
    })
  } catch (requestError) {
    if (isAxiosError(requestError) && requestError.response?.status === 404) {
      return null
    }

    throw requestError
  }
}

export async function createAnswer(
  assignmentId: AssignmentId,
  files: readonly File[],
): Promise<OpenTaskAnswerDto> {
  return apiRequest<OpenTaskAnswerDto, FormData>({
    method: 'POST',
    url: '/openTasksAnswers',
    data: buildAnswerFormData(assignmentId, files),
  })
}

export async function updateAnswer(
  assignmentId: AssignmentId,
  files: readonly File[],
): Promise<OpenTaskAnswerDto> {
  return apiRequest<OpenTaskAnswerDto, FormData>({
    method: 'PUT',
    url: '/openTasksAnswers',
    data: buildAnswerFormData(assignmentId, files),
  })
}

export async function deleteAnswer(answerId: AnswerId): Promise<void> {
  await apiRequest({ method: 'DELETE', url: `/openTasksAnswers/${answerId.toString()}` })
}
