import type { AssignedTestDetailDto } from '../types'

import { apiRequest } from '@/shared/api'
import type { TestId } from '@/shared/types/ids'

export async function startAssignedTest(testId: TestId): Promise<AssignedTestDetailDto> {
  return apiRequest<AssignedTestDetailDto>({
    method: 'GET',
    url: `/tasks/assigned/test/${testId.toString()}`,
  })
}

export type SaveTestTaskAnswerRequest = {
  testTaskAssignmentId: number
  selectedOptionIds: number[]
}

export type SaveTestTaskAnswerResponse = {
  id: number
  testTaskAssignmentId: number
  selectedOptionIds: number[]
  createdAt: string
  updatedAt: string
}

export async function saveTestTaskAnswer(
  payload: SaveTestTaskAnswerRequest,
): Promise<SaveTestTaskAnswerResponse> {
  return apiRequest<SaveTestTaskAnswerResponse, SaveTestTaskAnswerRequest>({
    method: 'PUT',
    url: '/testTasksAnswers',
    data: payload,
  })
}

export async function submitTest(testAssignmentId: TestId): Promise<void> {
  await apiRequest({
    method: 'PATCH',
    url: `/testTasksAnswers/test/${testAssignmentId.toString()}/submit`,
  })
}
