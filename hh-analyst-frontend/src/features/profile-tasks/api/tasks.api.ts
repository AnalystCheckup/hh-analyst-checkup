import { isAxiosError } from 'axios'

import type { AssignmentOpenTaskResponse, CandidateTestResponse } from '../types'

import { apiRequest } from '@/shared/api'
import type { AssignmentId } from '@/shared/types/ids'

export type AssignedTasksDto = {
  openTasks: AssignmentOpenTaskResponse[]
  tests: CandidateTestResponse[]
}

export async function getAssignedTasks(): Promise<AssignedTasksDto> {
  return apiRequest<AssignedTasksDto>({
    method: 'GET',
    url: '/tasks/assigned',
  })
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
