import {
  type AnswersOfUser,
  type CandidateSelectionResult,
  type File,
  type Review,
  type ReviewRequest,
} from '../types'

import { apiRequest } from '@/shared/api'
import type { AnswerId, CandidateId, OpenTaskId } from '@/shared/types/ids'
import type { SelectionResult } from '@/shared/types/selectionResult'

type CandidateStatusResponse = {
  userId: CandidateId
  selectionResult: SelectionResult | null
}

export async function changeReview(answerId: AnswerId, data: ReviewRequest): Promise<Review> {
  const response: Review = await apiRequest<Review>({
    method: 'PUT',
    url: `/admin/openTaskReviews/${answerId.toString()}`,
    data,
  })

  return response
}

export async function createReview(answerId: AnswerId, data: ReviewRequest): Promise<Review> {
  const response: Review = await apiRequest<Review>({
    method: 'POST',
    url: `/admin/openTaskReviews/${answerId.toString()}`,
    data,
  })

  return response
}

export async function getAllAnswersOfUser(candidateId: CandidateId): Promise<AnswersOfUser> {
  const response: AnswersOfUser = await apiRequest<AnswersOfUser>({
    method: 'GET',
    url: `/admin/openTaskReviews/candidates/${candidateId.toString()}`,
  })

  return response
}

export async function getTaskFiles(taskId: OpenTaskId): Promise<File[]> {
  return apiRequest<File[]>({
    method: 'GET',
    url: `/tasks/${taskId.toString()}/files`,
  })
}

export async function getCandidateSelectionResult(
  candidateId: CandidateId,
): Promise<SelectionResult> {
  const candidates = await apiRequest<CandidateStatusResponse[]>({
    method: 'GET',
    url: '/admin/dashboard/candidates',
  })

  return (
    candidates.find((candidate) => candidate.userId === candidateId)?.selectionResult ?? 'PENDING'
  )
}

export async function completeReview(userId: CandidateId): Promise<CandidateSelectionResult> {
  return apiRequest<CandidateSelectionResult>({
    method: 'POST',
    url: `/admin/candidates/${userId.toString()}/completeReview`,
  })
}
