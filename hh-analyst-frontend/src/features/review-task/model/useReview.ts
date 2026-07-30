import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  changeReview,
  completeReview as completeReviewRequest,
  createReview,
  getAllAnswersOfUser,
  getCandidateCv,
  getCandidateReviewDetails,
  getTaskFiles,
} from '../api/review'
import { getReviewErrorMessage } from '../lib/getReviewErrorMessage'
import type { ReviewCandidate, ReviewRequest } from '../types'

import type { AnswerId, CandidateId } from '@/shared/types/ids'
import type { SelectionResult } from '@/shared/types/selectionResult'

type ReviewForm = { score: string; comment: string }
const EMPTY_FORM: ReviewForm = { score: '', comment: '' }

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

  const loadCandidate = useCallback(async () => {
    if (candidateId === null) {
      setIsLoading(false)
      return
    }
    setIsLoading(true)
    setError(null)
    try {
      const [data, candidateDetails, cvResult] = await Promise.all([
        getAllAnswersOfUser(candidateId),
        getCandidateReviewDetails(candidateId),
        getCandidateCv(candidateId)
          .then((cvFiles) => ({ cvFiles, cvLoadFailed: false }))
          .catch(() => ({ cvFiles: [], cvLoadFailed: true })),
      ])
      const answers = Array.isArray(data.answers) ? data.answers : []
      const answersWithTaskFiles = await Promise.all(
        answers.map(async (answer) =>
          Array.isArray(answer.taskFiles)
            ? answer
            : { ...answer, taskFiles: await getTaskFiles(answer.openTaskId) },
        ),
      )
      const normalizedCandidate = {
        ...data,
        ...candidateDetails,
        ...cvResult,
        answers: answersWithTaskFiles,
      }
      setCandidate(normalizedCandidate)
      const firstAnswer = normalizedCandidate.answers[0] ?? null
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
      setCandidate(null)
      setSelectedAnswerId(null)
      setForm(EMPTY_FORM)
      setCompleteError(null)
      setError(getReviewErrorMessage(requestError))
    } finally {
      setIsLoading(false)
    }
  }, [candidateId])

  useEffect(() => {
    // Initial data loading is the external synchronization owned by this hook.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCandidate()
  }, [loadCandidate])

  const selectedAnswer = useMemo(
    () => candidate?.answers.find((answer) => answer.answerId === selectedAnswerId) ?? null,
    [candidate, selectedAnswerId],
  )
  const isReviewCompleted = candidate !== null && candidate.selectionResult !== 'PENDING'
  const canCompleteReview =
    candidate !== null &&
    candidate.answers.length > 0 &&
    candidate.answers.every((answer) => answer.review !== null)

  const selectAnswer = (answerId: AnswerId) => {
    const answer = candidate?.answers.find((item) => item.answerId === answerId)
    setSelectedAnswerId(answerId)
    setForm(
      answer?.review
        ? { score: answer.review.score.toString(), comment: answer.review.comment }
        : EMPTY_FORM,
    )
    setSaveError(null)
    setIsSaved(false)
  }

  const updateSelectionResult = (selectionResult: SelectionResult) => {
    setCandidate((current) => (current === null ? current : { ...current, selectionResult }))
    setCompleteError(null)
  }

  const updateForm = (values: Partial<ReviewForm>) => {
    if (isReviewCompleted) {
      return
    }
    setForm((current) => ({ ...current, ...values }))
    setIsSaved(false)
  }

  const score = Number(form.score)
  const maxScore = selectedAnswer?.maxScore ?? 0
  const formError =
    form.score === '' || !Number.isInteger(score) || score < 0 || score > maxScore
      ? `Укажите целое число от 0 до ${maxScore.toString()}`
      : null

  const saveReview = async () => {
    if (selectedAnswer === null || formError !== null || isReviewCompleted) {
      return
    }

    const request: ReviewRequest = { score, comment: form.comment.trim() }
    setIsSaving(true)
    setSaveError(null)
    setIsSaved(false)
    try {
      const savedReview = selectedAnswer.review
        ? await changeReview(selectedAnswer.answerId, request)
        : await createReview(selectedAnswer.answerId, request)
      setCandidate((current) =>
        current === null
          ? current
          : {
              ...current,
              answers: current.answers.map((answer) =>
                answer.answerId === selectedAnswer.answerId
                  ? { ...answer, review: savedReview }
                  : answer,
              ),
            },
      )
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
        current === null ? current : { ...current, selectionResult: result.selectionResult },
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
    loadCandidate,
    selectAnswer,
    updateSelectionResult,
    updateForm,
    saveReview,
    completeCandidateReview,
  }
}
