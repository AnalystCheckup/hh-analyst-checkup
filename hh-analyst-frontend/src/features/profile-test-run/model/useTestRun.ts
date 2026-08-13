import { useCallback, useEffect, useRef, useState } from 'react'

import { saveTestTaskAnswer, startAssignedTest, submitTest } from '../api/test-run.api'
import { type AnswerSaveQueue, createAnswerSaveQueue } from '../lib/answerSaveQueue'
import { clearSavedAnswers, readSavedAnswers, saveAnswers } from '../lib/answersStorage'
import { mergeAnswers } from '../lib/mergeAnswers'
import type { AssignedTestDetailDto, SelectedAnswers } from '../types'

import { getErrorMessage } from '@/shared/lib/errors'
import type { TestId } from '@/shared/types/ids'

export function useTestRun(testId: TestId) {
  const [test, setTest] = useState<AssignedTestDetailDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<SelectedAnswers>({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const answerQueueRef = useRef<AnswerSaveQueue | null>(null)

  const getAnswerQueue = useCallback((): AnswerSaveQueue => {
    answerQueueRef.current ??= createAnswerSaveQueue((taskAssignmentId, selectedOptionIds) =>
      saveTestTaskAnswer({ testTaskAssignmentId: taskAssignmentId, selectedOptionIds }),
    )

    return answerQueueRef.current
  }, [])

  useEffect(() => {
    let isCancelled = false

    async function load() {
      setIsLoading(true)
      setError(null)

      try {
        const response = await startAssignedTest(testId)

        if (isCancelled) {
          return
        }

        const serverAnswers: SelectedAnswers = Object.fromEntries(
          response.tasks.map((task) => [task.id, task.selectedOptionIds]),
        )
        const localAnswers = readSavedAnswers(testId)
        const { answers: mergedAnswers, unsynced } = mergeAnswers(serverAnswers, localAnswers)

        setTest(response)
        setAnswers(mergedAnswers)
        saveAnswers(testId, mergedAnswers)

        unsynced.forEach(({ taskId, selectedOptionIds }) => {
          getAnswerQueue().enqueue(taskId, selectedOptionIds)
        })
      } catch (requestError) {
        if (!isCancelled) {
          setError(
            getErrorMessage(
              requestError,
              'Не удалось загрузить тест. Попробуйте обновить страницу.',
            ),
          )
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false)
        }
      }
    }

    void load()

    return () => {
      isCancelled = true
    }
  }, [testId, getAnswerQueue])

  const tasks = test?.tasks ?? []
  const totalCount = tasks.length
  const currentTask = tasks[currentIndex] ?? null
  const isLastQuestion = currentIndex === totalCount - 1

  const selectAnswer = useCallback(
    (taskId: number, optionId: number, isMultiple: boolean) => {
      setAnswers((current) => {
        const currentSelection = current[taskId] ?? []
        const nextSelection = isMultiple
          ? currentSelection.includes(optionId)
            ? currentSelection.filter((id) => id !== optionId)
            : [...currentSelection, optionId]
          : [optionId]

        const next = { ...current, [taskId]: nextSelection }

        saveAnswers(testId, next)
        getAnswerQueue().enqueue(taskId, nextSelection)

        return next
      })
    },
    [testId, getAnswerQueue],
  )

  const goToQuestion = useCallback(
    (index: number) => {
      setCurrentIndex((current) => (index >= 0 && index < totalCount ? index : current))
    },
    [totalCount],
  )

  const goNext = useCallback(() => {
    setCurrentIndex((current) => Math.min(current + 1, totalCount - 1))
  }, [totalCount])

  const submit = useCallback(async () => {
    if (isSubmitting) {
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const queue = getAnswerQueue()

      await queue.waitForAll()

      if (queue.getFailedTaskAssignmentIds().length > 0) {
        await queue.retryFailed()
      }

      if (queue.getFailedTaskAssignmentIds().length > 0) {
        setSubmitError(
          'Не удалось сохранить часть ответов. Проверьте подключение к интернету и попробуйте снова.',
        )
        return
      }

      await submitTest(testId)

      clearSavedAnswers(testId)
      setIsSubmitted(true)
    } catch (requestError) {
      setSubmitError(getErrorMessage(requestError, 'Не удалось отправить тест. Попробуйте снова.'))
    } finally {
      setIsSubmitting(false)
    }
  }, [isSubmitting, testId, getAnswerQueue])

  return {
    test,
    isLoading,
    error,
    tasks,
    totalCount,
    currentIndex,
    currentTask,
    isLastQuestion,
    answers,
    isSubmitted,
    isSubmitting,
    submitError,
    selectAnswer,
    goToQuestion,
    goNext,
    submit,
  }
}
