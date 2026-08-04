import { useCallback, useEffect, useState } from 'react'

import { startAssignedTest } from '../api/test-run.api'
import { clearSavedAnswers, readSavedAnswers, saveAnswers } from '../lib/answersStorage'
import type { AssignedTestDetailDto, SelectedAnswers } from '../types'

import type { TestId } from '@/shared/types/ids'

export function useTestRun(testId: TestId) {
  const [test, setTest] = useState<AssignedTestDetailDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<SelectedAnswers>({})
  const [isSubmitted, setIsSubmitted] = useState(false)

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

        setTest(response)
        setAnswers(readSavedAnswers(testId))
      } catch {
        if (!isCancelled) {
          setError('Не удалось загрузить тест. Попробуйте обновить страницу.')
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
  }, [testId])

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

        return next
      })
    },
    [testId],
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

  const submit = useCallback(() => {
    clearSavedAnswers(testId)
    setIsSubmitted(true)
  }, [testId])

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
    selectAnswer,
    goToQuestion,
    goNext,
    submit,
  }
}
