import { useCallback, useEffect, useState } from 'react'

import { getAnswerStatus, getAssignedTasks, submitAllAnswers } from '../api/tasks.api'
import { getSubmitAllErrorMessage } from '../lib/getSubmitAllErrorMessage'
import { mapAssignedTaskToCandidateTask } from '../lib/mapAssignedTask'
import type { CandidateTask, SubmitTasksDialogStage } from '../types'

import { useAppSelector } from '@/app/store'
import { selectSessionUser } from '@/entities/session'

export function useTasksBoard() {
  const sessionUser = useAppSelector(selectSessionUser)
  const deadline = sessionUser?.tokenExpiresAt ?? null

  const [tasks, setTasks] = useState<CandidateTask[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [dialogStage, setDialogStage] = useState<SubmitTasksDialogStage | null>(null)

  const loadTasks = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const assignedTasks = await getAssignedTasks()
      const statuses = await Promise.all(
        assignedTasks.map((task) => getAnswerStatus(task.assignmentId)),
      )

      setTasks(
        assignedTasks.map((task, index) =>
          mapAssignedTaskToCandidateTask(task, statuses[index] ?? null),
        ),
      )
    } catch {
      setError('Не удалось загрузить задания. Попробуйте обновить страницу.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadTasks()
  }, [loadTasks])

  const totalCount = tasks.length
  const completedCount = tasks.filter((task) => task.status !== 'NOT_STARTED').length
  const hasDraftAnswers = tasks.some((task) => task.status === 'IN_PROGRESS')
  const hasSubmittedAnswers = tasks.some((task) => task.status === 'SUBMITTED')
  const canShowSubmitButton = totalCount > 0 && (hasDraftAnswers || !hasSubmittedAnswers)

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
    tasks,
    deadline,
    isLoading,
    error,
    totalCount,
    completedCount,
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
