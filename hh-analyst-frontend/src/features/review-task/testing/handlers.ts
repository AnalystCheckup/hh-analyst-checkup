import { http, HttpResponse } from 'msw'

import type { OpenTaskAiReview } from '../types'

import { aiReviewFixture, aiReviewHistoryFixture } from './fixtures'

import type { ApiErrorResponse } from '@/shared/api'

type HandlerOptions<T> = {
  body?: T
  status?: number
}

export const createGetOpenTaskAiReviewHandler = ({
  body = aiReviewFixture,
  status = 200,
}: HandlerOptions<OpenTaskAiReview | ApiErrorResponse> = {}) =>
  http.get('*/admin/openTaskAiReviews/:answerId', () => HttpResponse.json(body, { status }))

export const createStartOpenTaskAiReviewHandler = ({
  body = aiReviewFixture,
  status = 200,
}: HandlerOptions<OpenTaskAiReview | ApiErrorResponse> = {}) =>
  http.post('*/admin/openTaskAiReviews/:answerId', () => HttpResponse.json(body, { status }))

export const createGetOpenTaskAiReviewHistoryHandler = ({
  body = aiReviewHistoryFixture,
  status = 200,
}: HandlerOptions<OpenTaskAiReview[] | ApiErrorResponse> = {}) =>
  http.get('*/admin/openTaskAiReviews/:answerId/history', () => HttpResponse.json(body, { status }))

export const getOpenTaskAiReviewHandler = createGetOpenTaskAiReviewHandler()
export const startOpenTaskAiReviewHandler = createStartOpenTaskAiReviewHandler()
export const getOpenTaskAiReviewHistoryHandler = createGetOpenTaskAiReviewHistoryHandler()

export const reviewTaskHandlers = [
  getOpenTaskAiReviewHandler,
  startOpenTaskAiReviewHandler,
  getOpenTaskAiReviewHistoryHandler,
]
