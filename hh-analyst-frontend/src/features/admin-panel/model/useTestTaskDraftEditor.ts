import { useState } from 'react'

import { publishTestTask, updateDetailedTestTask } from '../api/tasks'
import type { DetailedTestTask } from '../types'

import { getTestTaskFormValues, getTestTaskRequest } from './testTaskForm'
import { useTestTaskForm } from './useTestTaskForm'

import { getErrorMessage } from '@/shared/lib/errors'

type TestTaskDraftAction = 'save' | 'publish' | null

export function useTestTaskDraftEditor(task: DetailedTestTask) {
  const form = useTestTaskForm(getTestTaskFormValues(task))
  const [action, setAction] = useState<TestTaskDraftAction>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const save = async (): Promise<DetailedTestTask | null> => {
    if (!form.validate()) {
      return null
    }

    try {
      setAction('save')
      setSubmitError(null)
      return await updateDetailedTestTask(task.id, getTestTaskRequest(form.values))
    } catch (requestError) {
      setSubmitError(
        getErrorMessage(requestError, 'Не удалось сохранить изменения. Попробуйте ещё раз.'),
      )
      return null
    } finally {
      setAction(null)
    }
  }

  const publish = async (): Promise<DetailedTestTask | null> => {
    if (!form.validate()) {
      return null
    }

    try {
      setAction('publish')
      setSubmitError(null)
      await updateDetailedTestTask(task.id, getTestTaskRequest(form.values))
      return await publishTestTask(task.id)
    } catch (requestError) {
      setSubmitError(
        getErrorMessage(requestError, 'Не удалось опубликовать задание. Попробуйте ещё раз.'),
      )
      return null
    } finally {
      setAction(null)
    }
  }

  return {
    form,
    submitError,
    isSaving: action === 'save',
    isPublishing: action === 'publish',
    isSubmitting: action !== null,
    save,
    publish,
  }
}
