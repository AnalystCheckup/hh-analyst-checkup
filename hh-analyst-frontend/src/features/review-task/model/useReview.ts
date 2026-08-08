import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { isAxiosError } from 'axios'

import { getOpenTaskAIReview, startOpenTaskAIReview } from '../api/ai'
import {
  changeReview,
  completeReview as completeReviewRequest,
  createReview,
  getAllAnswersOfUser,
  getCandidateCv,
  getCandidateReviewDetails,
  getTaskFiles,
} from '../api/review'
import { getAiReviewFailure } from '../lib/getAiReviewFailure'
import { getReviewErrorMessage } from '../lib/getReviewErrorMessage'
import type { OpenTaskAiReviewState, ReviewCandidate, ReviewRequest } from '../types'

import type { AnswerId, CandidateId } from '@/shared/types/ids'
import type { SelectionResult } from '@/shared/types/selectionResult'

type ReviewForm = {
  score: string
  comment: string
}

const EMPTY_FORM: ReviewForm = {
  score: '',
  comment: '',
}

const EMPTY_AI_REVIEW_STATE: OpenTaskAiReviewState = {
  status: 'empty',
}

const AI_REVIEW_POLL_INTERVAL_MS = 2_000
const AI_REVIEW_POLL_ATTEMPTS = 3

const wait = (delay: number): Promise<void> =>
  new Promise((resolve) => {
    window.setTimeout(resolve, delay)
  })

const getFailedAiReviewState = (error: unknown): OpenTaskAiReviewState => {
  const failure = getAiReviewFailure(error)

  if (failure.kind === 'not-possible') {
    return {
      status: 'not-possible',
      message: failure.message,
    }
  }

  if (failure.kind === 'unavailable') {
    return {
      status: 'unavailable',
      message: failure.message,
    }
  }

  return {
    status: 'error',
    message: failure.message,
  }
}

export function useReview(candidateId: CandidateId | null) {
  const [candidate, setCandidate] = useState<ReviewCandidate | null>(null)

  const [selectedAnswerId, setSelectedAnswerId] = useState<AnswerId | null>(null)

  const [form, setForm] = useState<ReviewForm>(EMPTY_FORM)

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isCompleting, setIsCompleting] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [completeError, setCompleteError] = useState<string | null>(null)

  const [isSaved, setIsSaved] = useState(false)

  const [aiReviewStates, setAiReviewStates] = useState<Record<number, OpenTaskAiReviewState>>({})

  /**
   * Защита от повторных параллельных GET-запросов
   * AI-ревью для одного ответа.
   */
  const loadingAiReviewIdsRef = useRef<Set<AnswerId>>(new Set())

  /**
   * Защита от повторных параллельных POST-запросов
   * AI-ревью для одного ответа.
   */
  const requestingAiReviewIdsRef = useRef<Set<AnswerId>>(new Set())

  /**
   * Только получает данные кандидата.
   *
   * Здесь нет setState, поэтому функцию безопасно использовать
   * при автоматической загрузке из useEffect.
   */
  const fetchCandidate = useCallback(async (id: CandidateId): Promise<ReviewCandidate> => {
    const [data, candidateDetails, cvResult] = await Promise.all([
      getAllAnswersOfUser(id),
      getCandidateReviewDetails(id),
      getCandidateCv(id)
        .then((cvFiles) => ({
          cvFiles,
          cvLoadFailed: false,
        }))
        .catch(() => ({
          cvFiles: [],
          cvLoadFailed: true,
        })),
    ])

    const answers = Array.isArray(data.answers) ? data.answers : []

    const answersWithTaskFiles = await Promise.all(
      answers.map(async (answer) => {
        if (Array.isArray(answer.taskFiles)) {
          return answer
        }

        const taskFiles = await getTaskFiles(answer.openTaskId)

        return {
          ...answer,
          taskFiles,
        }
      }),
    )

    return {
      ...data,
      ...candidateDetails,
      ...cvResult,
      answers: answersWithTaskFiles,
    }
  }, [])

  /**
   * Ручная повторная загрузка кандидата.
   *
   * Используется по кнопке «Повторить», поэтому здесь можно
   * синхронно переключать loading-состояние.
   */
  const loadCandidate = useCallback(async (): Promise<void> => {
    if (candidateId === null) {
      return
    }

    setIsLoading(true)
    setError(null)
    setCompleteError(null)

    try {
      const normalizedCandidate = await fetchCandidate(candidateId)

      const firstAnswer = normalizedCandidate.answers[0] ?? null

      loadingAiReviewIdsRef.current.clear()
      requestingAiReviewIdsRef.current.clear()

      setCandidate(normalizedCandidate)
      setAiReviewStates({})
      setSelectedAnswerId(firstAnswer?.answerId ?? null)

      setForm(
        firstAnswer?.review
          ? {
              score: firstAnswer.review.score.toString(),
              comment: firstAnswer.review.comment,
            }
          : EMPTY_FORM,
      )
    } catch (requestError) {
      loadingAiReviewIdsRef.current.clear()
      requestingAiReviewIdsRef.current.clear()

      setCandidate(null)
      setSelectedAnswerId(null)
      setForm(EMPTY_FORM)
      setAiReviewStates({})
      setCompleteError(null)
      setError(getReviewErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [candidateId, fetchCandidate])

  /**
   * Автоматическая загрузка кандидата.
   *
   * В теле эффекта нет вызова функции, которая синхронно
   * выполняет setState. Все обновления происходят после
   * завершения Promise.
   */
  useEffect(() => {
    let isCancelled = false

    if (candidateId !== null) {
      void fetchCandidate(candidateId)
        .then((normalizedCandidate) => {
          if (isCancelled) {
            return
          }

          const firstAnswer = normalizedCandidate.answers[0] ?? null

          loadingAiReviewIdsRef.current.clear()
          requestingAiReviewIdsRef.current.clear()

          setCandidate(normalizedCandidate)
          setAiReviewStates({})
          setSelectedAnswerId(firstAnswer?.answerId ?? null)
          setError(null)
          setCompleteError(null)

          setForm(
            firstAnswer?.review
              ? {
                  score: firstAnswer.review.score.toString(),
                  comment: firstAnswer.review.comment,
                }
              : EMPTY_FORM,
          )
        })
        .catch((requestError: unknown) => {
          if (isCancelled) {
            return
          }

          loadingAiReviewIdsRef.current.clear()
          requestingAiReviewIdsRef.current.clear()

          setCandidate(null)
          setSelectedAnswerId(null)
          setForm(EMPTY_FORM)
          setAiReviewStates({})
          setCompleteError(null)
          setError(getReviewErrorMessage(requestError))
        })
        .finally(() => {
          if (!isCancelled) {
            setIsLoading(false)
          }
        })
    }

    return () => {
      isCancelled = true
    }
  }, [candidateId, fetchCandidate])

  const selectedAnswer = useMemo(
    () => candidate?.answers.find((answer) => answer.answerId === selectedAnswerId) ?? null,
    [candidate, selectedAnswerId],
  )

  /**
   * null означает, что AI-ревью для выбранного ответа
   * ещё не запрашивалось.
   */
  const selectedAiReviewState =
    selectedAnswer === null
      ? EMPTY_AI_REVIEW_STATE
      : (aiReviewStates[selectedAnswer.answerId] ?? null)

  const isReviewCompleted = candidate !== null && candidate.selectionResult !== 'PENDING'

  const setAiReviewState = useCallback((answerId: AnswerId, state: OpenTaskAiReviewState): void => {
    setAiReviewStates((current) => ({
      ...current,
      [answerId]: state,
    }))
  }, [])

  const pollAiReview = useCallback(
    async (answerId: AnswerId, conflictMessage: string): Promise<void> => {
      for (let attempt = 0; attempt < AI_REVIEW_POLL_ATTEMPTS; attempt += 1) {
        await wait(AI_REVIEW_POLL_INTERVAL_MS)

        try {
          const review = await getOpenTaskAIReview(answerId)

          setAiReviewState(answerId, {
            status: 'received',
            review,
          })
          return
        } catch (requestError) {
          const isReviewStillPending =
            isAxiosError(requestError) && requestError.response?.status === 404

          if (!isReviewStillPending) {
            setAiReviewState(answerId, getFailedAiReviewState(requestError))
            return
          }
        }
      }

      setAiReviewState(answerId, {
        status: 'unavailable',
        message: conflictMessage,
      })
    },
    [setAiReviewState],
  )

  /**
   * Создание или повторная генерация AI-ревью через POST.
   *
   * Используется:
   * 1. автоматически, когда GET вернул 404;
   * 2. вручную по кнопке «Повторить AI-ревью».
   */
  const requestAiReview = useCallback(
    async (answerId: AnswerId): Promise<void> => {
      if (isReviewCompleted || requestingAiReviewIdsRef.current.has(answerId)) {
        return
      }

      requestingAiReviewIdsRef.current.add(answerId)

      setAiReviewState(answerId, {
        status: 'requesting',
      })

      try {
        const review = await startOpenTaskAIReview(answerId)

        setAiReviewState(answerId, {
          status: 'received',
          review,
        })
      } catch (requestError) {
        const failure = getAiReviewFailure(requestError)

        if (failure.kind === 'already-running') {
          setAiReviewState(answerId, {
            status: 'checking',
          })
          await pollAiReview(answerId, failure.message)
          return
        }

        setAiReviewState(answerId, getFailedAiReviewState(requestError))
      } finally {
        requestingAiReviewIdsRef.current.delete(answerId)
      }
    },
    [isReviewCompleted, pollAiReview, setAiReviewState],
  )

  /**
   * Автоматическое получение AI-ревью.
   *
   * 1. Выполняет GET существующего отчёта.
   * 2. При 200 сохраняет полученный отчёт.
   * 3. При 404 автоматически вызывает POST.
   * 4. При другой ошибке сохраняет состояние ошибки.
   *
   * Внутри тела эффекта нет синхронного setState.
   */
  useEffect(() => {
    let isCancelled = false

    const answerId = selectedAnswer?.answerId ?? null

    if (
      answerId !== null &&
      !isReviewCompleted &&
      selectedAiReviewState === null &&
      !loadingAiReviewIdsRef.current.has(answerId)
    ) {
      loadingAiReviewIdsRef.current.add(answerId)

      void getOpenTaskAIReview(answerId)
        .then((review) => {
          if (isCancelled) {
            return
          }

          setAiReviewState(answerId, {
            status: 'received',
            review,
          })
        })
        .catch((requestError: unknown) => {
          if (isCancelled) {
            return
          }

          const isReviewNotFound =
            isAxiosError(requestError) && requestError.response?.status === 404

          if (isReviewNotFound) {
            void requestAiReview(answerId)
            return
          }

          setAiReviewState(answerId, getFailedAiReviewState(requestError))
        })
        .finally(() => {
          loadingAiReviewIdsRef.current.delete(answerId)
        })
    }

    return () => {
      isCancelled = true
    }
  }, [isReviewCompleted, selectedAnswer, selectedAiReviewState, requestAiReview, setAiReviewState])

  const canCompleteReview =
    candidate !== null &&
    candidate.answers.length > 0 &&
    candidate.answers.every((answer) => answer.review !== null)

  const selectAnswer = useCallback(
    (answerId: AnswerId): void => {
      const answer = candidate?.answers.find((item) => item.answerId === answerId)

      setSelectedAnswerId(answerId)

      setForm(
        answer?.review
          ? {
              score: answer.review.score.toString(),
              comment: answer.review.comment,
            }
          : EMPTY_FORM,
      )

      setSaveError(null)
      setIsSaved(false)
    },
    [candidate],
  )

  const updateSelectionResult = (selectionResult: SelectionResult): void => {
    setCandidate((current) =>
      current === null
        ? current
        : {
            ...current,
            selectionResult,
          },
    )

    setCompleteError(null)
  }

  const updateForm = (values: Partial<ReviewForm>): void => {
    if (isReviewCompleted) {
      return
    }

    setForm((current) => ({
      ...current,
      ...values,
    }))

    setIsSaved(false)
  }

  const score = Number(form.score)
  const maxScore = selectedAnswer?.maxScore ?? 0

  const formError =
    form.score === '' || !Number.isInteger(score) || score < 0 || score > maxScore
      ? `Укажите целое число от 0 до ${maxScore.toString()}`
      : null

  const saveReview = async (): Promise<void> => {
    if (selectedAnswer === null || formError !== null || isReviewCompleted) {
      return
    }

    const request: ReviewRequest = {
      score,
      comment: form.comment.trim(),
    }

    setIsSaving(true)
    setSaveError(null)
    setIsSaved(false)

    try {
      const savedReview = selectedAnswer.review
        ? await changeReview(selectedAnswer.answerId, request)
        : await createReview(selectedAnswer.answerId, request)

      setCandidate((current) => {
        if (current === null) {
          return current
        }

        return {
          ...current,
          answers: current.answers.map((answer) =>
            answer.answerId === selectedAnswer.answerId
              ? {
                  ...answer,
                  review: savedReview,
                }
              : answer,
          ),
        }
      })

      setIsSaved(true)
    } catch (requestError) {
      setSaveError(getReviewErrorMessage(requestError))
    } finally {
      setIsSaving(false)
    }
  }

  const completeCandidateReview = async (): Promise<boolean> => {
    if (candidate === null || isReviewCompleted || !canCompleteReview) {
      return false
    }

    setIsCompleting(true)
    setCompleteError(null)

    try {
      const result = await completeReviewRequest(candidate.candidateId)

      setCandidate((current) =>
        current === null
          ? current
          : {
              ...current,
              selectionResult: result.selectionResult,
            },
      )

      return true
    } catch (requestError) {
      setCompleteError(getReviewErrorMessage(requestError))

      return false
    } finally {
      setIsCompleting(false)
    }
  }

  return {
    candidate,
    selectedAnswer,
    form,
    isLoading,
    isSaving,
    isCompleting,
    error,
    saveError,
    completeError,
    isSaved,
    isReviewCompleted,
    canCompleteReview,
    formError,

    selectedAiReviewState: isReviewCompleted
      ? EMPTY_AI_REVIEW_STATE
      : (selectedAiReviewState ?? { status: 'checking' }),

    loadCandidate,
    selectAnswer,
    updateSelectionResult,
    updateForm,
    saveReview,
    completeCandidateReview,
    requestAiReview,
  }
}
