import { isAxiosError } from 'axios'

import type { AssignmentOpenTaskResponse } from '../types'

import { apiRequest } from '@/shared/api'
import type { AssignmentId } from '@/shared/types/ids'

type AllAssignedTasksDto = {
  openTasks: AssignmentOpenTaskResponse[]
  tests: unknown[]
}

export async function getAssignedTasks(): Promise<AssignmentOpenTaskResponse[]> {
  const response = await apiRequest<AllAssignedTasksDto>({
    method: 'GET',
    url: '/tasks/assigned',
  })

  return response.openTasks
}

export type AnswerStatus = 'DRAFT' | 'SUBMITTED' | 'DELETED'

type OpenTaskAnswerStatusDto = {
  status: AnswerStatus
}

export async function getAnswerStatus(assignmentId: AssignmentId): Promise<AnswerStatus | null> {
  try {
    const answer = await apiRequest<OpenTaskAnswerStatusDto>({
      method: 'GET',
      url: `/openTasksAnswers/assignment/${assignmentId.toString()}`,
    })

    return answer.status
  } catch (requestError) {
    if (isAxiosError(requestError) && requestError.response?.status === 404) {
      return null
    }

    throw requestError
  }
}

export async function submitAllAnswers(): Promise<void> {
  await apiRequest({ method: 'PATCH', url: '/openTasksAnswers/submit' })
}
