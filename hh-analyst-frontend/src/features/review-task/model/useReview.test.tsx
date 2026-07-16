import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { AnswersOfUser, CandidateSelectionResult, Review } from '../types'

import { useReview } from './useReview'

import { apiRequest } from '@/shared/api'
import type {
  AnswerId,
  AssignmentId,
  CandidateId,
  FileId,
  OpenTaskId,
  ReviewId,
} from '@/shared/types/ids'

vi.mock('@/shared/api', () => ({
  apiRequest: vi.fn(),
}))

const mockApiRequest = vi.mocked(apiRequest)

const candidateFixture: AnswersOfUser = {
  candidateId: 21 as CandidateId,
  firstName: 'Анна',
  lastName: 'Петрова',
  email: 'anna@example.com',
  answers: [
    {
      answerId: 101 as AnswerId,
      assignmentId: 201 as AssignmentId,
      openTaskId: 301 as OpenTaskId,
      taskTitle: 'SQL с кодом',
      conditionText: 'Найдите медианную зарплату.',
      withCoding: true,
      maxScore: 10,
      markingScheme: '- 5 баллов за корректный SQL',
      answerStatus: 'SUBMITTED',
      submittedAt: '2026-07-09T12:00:00Z',
      review: null,
      files: [
        {
          id: 401 as FileId,
          originalName: 'solution.sql',
          uploadedAt: '2026-07-09T12:00:00Z',
          url: '/files/solution.sql',
        },
      ],
    },
  ],
}

describe('useReview', () => {
  beforeEach(() => {
    mockApiRequest.mockReset()
  })

  it('создаёт ревью для непроверенного ответа и обновляет состояние', async () => {
    const savedReview: Review = {
      reviewId: 502 as ReviewId,
      answerId: 101 as AnswerId,
      score: 8,
      comment: 'Решение корректное',
      reviewedAt: '2026-07-09T15:00:00Z',
    }
    mockApiRequest
      .mockResolvedValueOnce(candidateFixture)
      .mockResolvedValueOnce([{ userId: 21, selectionResult: 'PENDING' }])
      .mockResolvedValueOnce(savedReview)

    const { result } = renderHook(() => useReview(21 as CandidateId))

    await waitFor(() => {
      expect(result.current.selectedAnswer?.answerId).toBe(101)
    })
    expect(result.current.isReviewCompleted).toBe(false)

    act(() => {
      result.current.updateForm({ score: '8', comment: 'Решение корректное' })
    })

    await act(async () => {
      await result.current.saveReview()
    })

    expect(mockApiRequest).toHaveBeenLastCalledWith({
      method: 'POST',
      url: '/admin/openTaskReviews/101',
      data: { score: 8, comment: 'Решение корректное' },
    })
    expect(result.current.isSaved).toBe(true)
    expect(result.current.selectedAnswer?.review).toEqual(savedReview)
  })

  it('завершает полностью проверенного кандидата и блокирует дальнейшее сохранение', async () => {
    const savedReview: Review = {
      reviewId: 502 as ReviewId,
      answerId: 101 as AnswerId,
      score: 8,
      comment: 'Решение корректное',
      reviewedAt: '2026-07-09T15:00:00Z',
    }
    const completedCandidate: AnswersOfUser = {
      ...candidateFixture,
      answers: candidateFixture.answers.map((answer) => ({ ...answer, review: savedReview })),
    }
    const completionResult: CandidateSelectionResult = {
      candidateId: 21 as CandidateId,
      totalScore: 8,
      totalMaxScore: 10,
      percentage: 80,
      selectionResult: 'PASS',
    }
    mockApiRequest
      .mockResolvedValueOnce(completedCandidate)
      .mockResolvedValueOnce([{ userId: 21, selectionResult: 'PENDING' }])
      .mockResolvedValueOnce(completionResult)

    const { result } = renderHook(() => useReview(21 as CandidateId))

    await waitFor(() => {
      expect(result.current.canCompleteReview).toBe(true)
    })

    await act(async () => {
      expect(await result.current.completeCandidateReview()).toBe(true)
    })

    expect(mockApiRequest).toHaveBeenLastCalledWith({
      method: 'POST',
      url: '/admin/candidates/21/completeReview',
    })
    expect(result.current.isReviewCompleted).toBe(true)
    expect(result.current.candidate?.selectionResult).toBe('PASS')

    await act(async () => {
      await result.current.saveReview()
    })

    expect(mockApiRequest).toHaveBeenCalledTimes(3)
  })

  it('восстанавливает завершённое состояние из статуса кандидата', async () => {
    mockApiRequest
      .mockResolvedValueOnce(candidateFixture)
      .mockResolvedValueOnce([{ userId: 21, selectionResult: 'REJECT' }])

    const { result } = renderHook(() => useReview(21 as CandidateId))

    await waitFor(() => {
      expect(result.current.candidate?.selectionResult).toBe('REJECT')
    })

    expect(result.current.isReviewCompleted).toBe(true)
  })
})
