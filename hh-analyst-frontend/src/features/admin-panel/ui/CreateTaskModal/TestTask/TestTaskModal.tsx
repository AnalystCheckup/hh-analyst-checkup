import { useState } from 'react'
import { Text } from '@hh.ru/magritte-ui'

import { getTestTaskRequest } from '../../../model/testTaskForm'
import { useTestTaskForm } from '../../../model/useTestTaskForm'
import type { DetailedTestTask } from '../../../types'
import { CreateTaskModalFooter } from '../CreateTaskModalFooter'
import { CreateTaskModalLayout } from '../CreateTaskModalLayout'

import { TestTaskContent } from './TestTaskContent'

import { createDetailedTestTask, publishTestTask } from '@/features/admin-panel/api/tasks'
import { getErrorMessage } from '@/shared/lib/errors'

type TestTaskModalProps = {
  isOpen: boolean
  onTaskCreated?: (task: DetailedTestTask) => void
  onClose: () => void
}

export function TestTaskModal({ isOpen, onTaskCreated, onClose }: TestTaskModalProps) {
  const form = useTestTaskForm()
  const [isSaving, setIsSaving] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const handleClose = () => {
    form.reset()
    setSubmitError(null)

    onClose()
  }

  const handleSaveDraft = async () => {
    if (!form.validate()) {
      return
    }

    try {
      setIsSaving(true)
      setSubmitError(null)
      const testTask = await createDetailedTestTask(getTestTaskRequest(form.values))
      onTaskCreated?.(testTask)
      handleClose()
    } catch (requestError) {
      setSubmitError(getErrorMessage(requestError, 'Не удалось сохранить черновик задания.'))
    } finally {
      setIsSaving(false)
    }
  }

  const handlePublish = async () => {
    if (!form.validate()) {
      return
    }

    try {
      setIsPublishing(true)
      setSubmitError(null)
      const testTask = await createDetailedTestTask(getTestTaskRequest(form.values))
      const publishedTask = await publishTestTask(testTask.id)
      onTaskCreated?.(publishedTask)
      handleClose()
    } catch (requestError) {
      setSubmitError(getErrorMessage(requestError, 'Не удалось опубликовать задание.'))
    } finally {
      setIsPublishing(false)
    }
  }

  return (
    <CreateTaskModalLayout
      isOpen={isOpen}
      onClose={handleClose}
      footer={
        <CreateTaskModalFooter
          onSaveDraft={() => {
            void handleSaveDraft()
          }}
          onSubmit={() => {
            void handlePublish()
          }}
          isSaving={isSaving}
          isPublishing={isPublishing}
        />
      }
    >
      <TestTaskContent form={form} />
      {submitError ? (
        <Text color="negative" role="alert">
          {submitError}
        </Text>
      ) : null}
    </CreateTaskModalLayout>
  )
}
