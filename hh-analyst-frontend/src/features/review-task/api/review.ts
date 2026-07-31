import {
  type AnswersOfUser,
  type CandidateSelectionResult,
  type File,
  type Review,
  type ReviewRequest,
} from '../types'

import { apiRequest } from '@/shared/api'
import type { StoredFile } from '@/shared/types/file'
import type { AnswerId, CandidateId, TaskId } from '@/shared/types/ids'
import type { SelectionResult } from '@/shared/types/selectionResult'

type CandidateStatusResponse = {
  userId: CandidateId
  selectionResult: SelectionResult | null
  middleName: string | null
  age: number | null
  university: string | null
}

export type CandidateReviewDetails = {
  selectionResult: SelectionResult
  middleName: string | null
  age: number | null
  university: string | null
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

export async function getTaskFiles(taskId: TaskId): Promise<File[]> {
  return apiRequest<File[]>({
    method: 'GET',
    url: `/tasks/${taskId.toString()}/files`,
  })
}

export async function getCandidateReviewDetails(
  candidateId: CandidateId,
): Promise<CandidateReviewDetails> {
  const candidates = await apiRequest<CandidateStatusResponse[]>({
    method: 'GET',
    url: '/admin/dashboard/candidates',
  })
  const candidate = candidates.find((item) => item.userId === candidateId)

  return {
    selectionResult: candidate?.selectionResult ?? 'PENDING',
    middleName: candidate?.middleName ?? null,
    age: candidate?.age ?? null,
    university: candidate?.university ?? null,
  }
}

export async function getCandidateCv(candidateId: CandidateId): Promise<StoredFile[]> {
  return apiRequest<StoredFile[]>({
    method: 'GET',
    url: `/admin/candidates/${candidateId.toString()}/cv`,
  })
}

export async function completeReview(userId: CandidateId): Promise<CandidateSelectionResult> {
  return apiRequest<CandidateSelectionResult>({
    method: 'POST',
    url: `/admin/candidates/${userId.toString()}/completeReview`,
  })
}
