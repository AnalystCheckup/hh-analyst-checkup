import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  aiReviewAlreadyRunningErrorFixture,
  aiReviewFixture,
  aiReviewNotPossibleErrorFixture,
  aiReviewUnavailableErrorFixture,
  reviewerFixture,
} from '../testing/fixtures'
import type { AnswersOfUser, CandidateSelectionResult, File, Review } from '../types'

import { useReview } from './useReview'

import { apiRequest } from '@/shared/api'
import { toId } from '@/shared/types/ids'

vi.mock('@/shared/api', () => ({
  apiRequest: vi.fn(),
}))

const mockApiRequest = vi.mocked(apiRequest)
const aiReviewNotFoundError = {
  isAxiosError: true,
  response: {
    status: 404,
    data: {
      message: 'Проверка не проводилась',
    },
  },
}

const createAiReviewRequestError = (status: number, message: string) => ({
  isAxiosError: true,
  response: {
    status,
    data: {
      status,
      error: 'Request failed',
      message,
      path: '/admin/openTaskAiReviews/101',
      fieldErrors: null,
    },
  },
})

const waitForAiReviewLookup = async () => {
  await waitFor(() => {
    expect(mockApiRequest).toHaveBeenCalledWith({
      method: 'GET',
      url: '/admin/openTaskAiReviews/101',
    })
  })
}

const candidateFixture: AnswersOfUser = {
  candidateId: toId(21, 'Candidate'),
  firstName: 'Анна',
  lastName: 'Петрова',
  email: 'anna@example.com',
  answers: [
    {
      answerId: toId(101, 'Answer'),
      assignmentId: toId(201, 'Assignment'),
      openTaskId: toId(301, 'Task'),
      taskTitle: 'SQL с кодом',
      conditionText: 'Найдите медианную зарплату.',
      withCoding: true,
      maxScore: 10,
      markingScheme: '- 5 баллов за корректный SQL',
      answerStatus: 'SUBMITTED',
      submittedAt: '2026-07-09T12:00:00Z',
      review: null,
      taskFiles: [],
      files: [
        {
          id: toId(401, 'File'),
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
      reviewId: toId(502, 'Review'),
      answerId: toId(101, 'Answer'),
      score: 8,
      comment: 'Решение корректное',
      reviewedAt: '2026-07-09T15:00:00Z',
      reviewer: reviewerFixture,
    }
    mockApiRequest
      .mockResolvedValueOnce(candidateFixture)
      .mockResolvedValueOnce([
        { userId: 21, selectionResult: 'PENDING', age: 23, university: 'МГУ' },
      ])
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(aiReviewNotFoundError)
      .mockResolvedValueOnce(aiReviewFixture)
      .mockResolvedValueOnce(savedReview)

    const { result } = renderHook(() => useReview(toId(21, 'Candidate')))

    await waitFor(() => {
      expect(result.current.selectedAnswer?.answerId).toBe(101)
    })
    expect(result.current.isReviewCompleted).toBe(false)

    await waitForAiReviewLookup()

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

  it('догружает файлы условия для ответа старой версии API', async () => {
    const taskFile: File = {
      id: toId(405, 'File'),
      originalName: 'Данные для SQL-отчёта.csv',
      uploadedAt: '2026-07-09T11:00:00Z',
      url: '/files/task-dataset.csv',
    }
    const legacyCandidate = {
      ...candidateFixture,
      answers: candidateFixture.answers.map((answer) => ({ ...answer, taskFiles: undefined })),
    } as unknown as AnswersOfUser

    mockApiRequest
      .mockResolvedValueOnce(legacyCandidate)
      .mockResolvedValueOnce([
        { userId: 21, selectionResult: 'PENDING', age: 23, university: 'МГУ' },
      ])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([taskFile])
      .mockRejectedValueOnce(aiReviewNotFoundError)

    const { result } = renderHook(() => useReview(toId(21, 'Candidate')))

    await waitFor(() => {
      expect(result.current.selectedAnswer?.taskFiles).toEqual([taskFile])
    })

    expect(mockApiRequest).toHaveBeenCalledWith({
      method: 'GET',
      url: '/tasks/301/files',
    })
  })

  it('завершает полностью проверенного кандидата и блокирует дальнейшее сохранение', async () => {
    const savedReview: Review = {
      reviewId: toId(502, 'Review'),
      answerId: toId(101, 'Answer'),
      score: 8,
      comment: 'Решение корректное',
      reviewedAt: '2026-07-09T15:00:00Z',
      reviewer: reviewerFixture,
    }
    const completedCandidate: AnswersOfUser = {
      ...candidateFixture,
      answers: candidateFixture.answers.map((answer) => ({ ...answer, review: savedReview })),
    }
    const completionResult: CandidateSelectionResult = {
      candidateId: toId(21, 'Candidate'),
      totalScore: 8,
      totalMaxScore: 10,
      percentage: 80,
      selectionResult: 'PASS',
    }
    mockApiRequest
      .mockResolvedValueOnce(completedCandidate)
      .mockResolvedValueOnce([
        { userId: 21, selectionResult: 'PENDING', age: 23, university: 'МГУ' },
      ])
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(aiReviewNotFoundError)
      .mockResolvedValueOnce(aiReviewFixture)
      .mockResolvedValueOnce(completionResult)

    const { result } = renderHook(() => useReview(toId(21, 'Candidate')))

    await waitFor(() => {
      expect(result.current.canCompleteReview).toBe(true)
    })
    await waitForAiReviewLookup()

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

    expect(mockApiRequest).toHaveBeenCalledTimes(6)
  })

  it.each(['PASS', 'REJECT'] as const)(
    'не обращается к AI-ревью для кандидата с финальным статусом %s',
    async (selectionResult) => {
      mockApiRequest
        .mockResolvedValueOnce(candidateFixture)
        .mockResolvedValueOnce([{ userId: 21, selectionResult, age: 23, university: 'МГУ' }])
        .mockResolvedValueOnce([])

      const { result } = renderHook(() => useReview(toId(21, 'Candidate')))

      await waitFor(() => {
        expect(result.current.candidate?.selectionResult).toBe(selectionResult)
      })

      expect(result.current.isReviewCompleted).toBe(true)
      expect(result.current.candidate).toMatchObject({
        age: 23,
        university: 'МГУ',
        cvFiles: [],
        cvLoadFailed: false,
      })

      expect(mockApiRequest).toHaveBeenCalledTimes(3)
      expect(result.current.selectedAiReviewState).toEqual({ status: 'empty' })
      expect(
        mockApiRequest.mock.calls.some(([config]) =>
          config.url?.includes('/admin/openTaskAiReviews/'),
        ),
      ).toBe(false)

      await act(async () => {
        await result.current.requestAiReview(toId(101, 'Answer'))
      })

      expect(mockApiRequest).toHaveBeenCalledTimes(3)
    },
  )

  it('автоматически запрашивает AI-ревью после 404 и сохраняет полученный ответ', async () => {
    const aiReview = {
      verdict: 'OK' as const,
      confidence: 'MEDIUM' as const,
      suggestedScore: 8,
      maxScore: 10,
      summary: 'Ответ можно оценить выше среднего.',
      criteria: [],
      flags: [],
      truncatedFiles: [],
    }

    mockApiRequest
      .mockResolvedValueOnce(candidateFixture)
      .mockResolvedValueOnce([
        { userId: 21, selectionResult: 'PENDING', age: 23, university: 'МГУ' },
      ])
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(aiReviewNotFoundError)
      .mockResolvedValueOnce(aiReview)

    const { result } = renderHook(() => useReview(toId(21, 'Candidate')))

    await waitFor(() => {
      expect(result.current.selectedAnswer?.answerId).toBe(101)
    })

    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith({
        method: 'GET',
        url: '/admin/openTaskAiReviews/101',
      })
    })

    await waitFor(() => {
      expect(mockApiRequest).toHaveBeenCalledWith({
        method: 'POST',
        url: '/admin/openTaskAiReviews/101',
      })
    })

    await waitFor(() => {
      expect(result.current.selectedAiReviewState).toEqual({
        status: 'received',
        review: aiReview,
      })
    })

    expect(mockApiRequest).toHaveBeenCalledTimes(5)
  })

  it.each([
    [
      422,
      aiReviewNotPossibleErrorFixture.message,
      { status: 'not-possible', message: aiReviewNotPossibleErrorFixture.message },
    ],
    [
      503,
      aiReviewUnavailableErrorFixture.message,
      { status: 'unavailable', message: aiReviewUnavailableErrorFixture.message },
    ],
  ] as const)(
    'показывает корректное состояние для ошибки AI-ревью %s',
    async (status, message, state) => {
      mockApiRequest
        .mockResolvedValueOnce(candidateFixture)
        .mockResolvedValueOnce([
          { userId: 21, selectionResult: 'PENDING', age: 23, university: 'МГУ' },
        ])
        .mockResolvedValueOnce([])
        .mockRejectedValueOnce(aiReviewNotFoundError)
        .mockRejectedValueOnce(createAiReviewRequestError(status, message))

      const { result } = renderHook(() => useReview(toId(21, 'Candidate')))

      await waitFor(() => {
        expect(result.current.selectedAiReviewState).toEqual(state)
      })
    },
  )

  it('после 409 дожидается выполняющегося AI-ревью через повторный GET', async () => {
    mockApiRequest
      .mockResolvedValueOnce(candidateFixture)
      .mockResolvedValueOnce([
        { userId: 21, selectionResult: 'PENDING', age: 23, university: 'МГУ' },
      ])
      .mockResolvedValueOnce([])
      .mockRejectedValueOnce(aiReviewNotFoundError)
      .mockRejectedValueOnce(
        createAiReviewRequestError(409, aiReviewAlreadyRunningErrorFixture.message),
      )
      .mockResolvedValueOnce(aiReviewFixture)

    const { result } = renderHook(() => useReview(toId(21, 'Candidate')))

    await waitFor(() => {
      expect(result.current.selectedAiReviewState).toEqual({ status: 'checking' })
    })

    await waitFor(
      () => {
        expect(result.current.selectedAiReviewState).toEqual({
          status: 'received',
          review: aiReviewFixture,
        })
      },
      { timeout: 3_000 },
    )

    expect(mockApiRequest).toHaveBeenLastCalledWith({
      method: 'GET',
      url: '/admin/openTaskAiReviews/101',
    })
  })
})
