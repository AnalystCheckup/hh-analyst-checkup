import type { OpenTaskAiReview } from '../types'

import { apiRequest } from '@/shared/api'
import type { AnswerId } from '@/shared/types/ids'

export function getOpenTaskAIReview(answerId: AnswerId): Promise<OpenTaskAiReview> {
  return apiRequest<OpenTaskAiReview>({
    method: 'GET',
    url: `/admin/openTaskAiReviews/${answerId.toString()}`,
  })
}

export function startOpenTaskAIReview(answerId: AnswerId): Promise<OpenTaskAiReview> {
  return apiRequest<OpenTaskAiReview>({
    method: 'POST',
    url: `/admin/openTaskAiReviews/${answerId.toString()}`,
  })
}

export function getHistoryOpenTaskAIReview(answerId: AnswerId): Promise<OpenTaskAiReview[]> {
  return apiRequest<OpenTaskAiReview[]>({
    method: 'GET',
    url: `/admin/openTaskAiReviews/${answerId.toString()}/history`,
  })
}
