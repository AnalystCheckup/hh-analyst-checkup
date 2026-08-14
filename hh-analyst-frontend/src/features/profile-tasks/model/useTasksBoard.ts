import { useCallback, useEffect, useState } from 'react'

import { getAnswerStatus, getAssignedTasks, submitAllAnswers } from '../api/tasks.api'
import { getSubmitAllErrorMessage } from '../lib/getSubmitAllErrorMessage'
import {
  mapAssignedTaskToCandidateTask,
  mapTestResponseToCandidateTestTask,
} from '../lib/mapAssignedTask'
import type { CandidateTask, CandidateTestTask, SubmitTasksDialogStage } from '../types'

import { useAppSelector } from '@/app/store'
import { selectSessionUser } from '@/entities/session'
import { getErrorMessage } from '@/shared/lib/errors'

export type TasksBoardItem =
  | { type: 'TEST'; data: CandidateTestTask }
  | { type: 'OPEN_TASK'; data: CandidateTask }

export function useTasksBoard() {
  const sessionUser = useAppSelector(selectSessionUser)
  const deadline = sessionUser?.tokenExpiresAt ?? null

  const [openTasks, setOpenTasks] = useState<CandidateTask[]>([])
  const [tests, setTests] = useState<CandidateTestTask[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [dialogStage, setDialogStage] = useState<SubmitTasksDialogStage | null>(null)

  const loadTasks = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const { openTasks: assignedOpenTasks, tests: assignedTests } = await getAssignedTasks()
      const statuses = await Promise.all(
        assignedOpenTasks.map((task) => getAnswerStatus(task.assignmentId)),
      )

      setOpenTasks(
        assignedOpenTasks.map((task, index) =>
          mapAssignedTaskToCandidateTask(task, statuses[index] ?? null),
        ),
      )
      setTests(assignedTests.map(mapTestResponseToCandidateTestTask))
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          'Не удалось загрузить задания. Попробуйте обновить страницу.',
        ),
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadTasks()
  }, [loadTasks])

  const items: TasksBoardItem[] = [
    ...tests.map((test): TasksBoardItem => ({ type: 'TEST', data: test })),
    ...openTasks.map((task): TasksBoardItem => ({ type: 'OPEN_TASK', data: task })),
  ]

  const totalCount = openTasks.length
  const completedCount = openTasks.filter((task) => task.status !== 'NOT_STARTED').length
  const hasDraftAnswers = openTasks.some((task) => task.status === 'IN_PROGRESS')
  const hasSubmittedAnswers = openTasks.some((task) => task.status === 'SUBMITTED')
  const canShowSubmitButton = totalCount > 0 && (hasDraftAnswers || !hasSubmittedAnswers)

  const summaryTotalCount = openTasks.length + tests.length
  const summaryCompletedCount =
    openTasks.filter((task) => task.status !== 'NOT_STARTED').length +
    tests.filter((test) => test.status === 'SUBMITTED').length

  const openSubmitDialog = () => {
    setSubmitError(null)
    setDialogStage(totalCount > 0 && completedCount === totalCount ? 'confirm' : 'incomplete')
  }

  const closeSubmitDialog = () => {
    if (!isSubmitting) {
      setDialogStage(null)
    }
  }

  const submitAll = async (): Promise<void> => {
    if (isSubmitting) {
      return
    }

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      await submitAllAnswers()
      await loadTasks()
      setDialogStage('success')
    } catch (requestError) {
      setSubmitError(getSubmitAllErrorMessage(requestError))
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    items,
    deadline,
    isLoading,
    error,
    totalCount,
    completedCount,
    summaryTotalCount,
    summaryCompletedCount,
    canShowSubmitButton,
    isSubmitting,
    submitError,
    dialogStage,
    openSubmitDialog,
    closeSubmitDialog,
    handleConfirmSubmit: () => {
      void submitAll()
    },
  }
}
