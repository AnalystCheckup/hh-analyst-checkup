import { useState } from 'react'

import { getTestTaskRequest } from '../../../model/testTaskForm'
import { useTestTaskForm } from '../../../model/useTestTaskForm'
import type { DetailedTestTask } from '../../../types'
import { CreateTaskModalFooter } from '../CreateTaskModalFooter'
import { CreateTaskModalLayout } from '../CreateTaskModalLayout'

import { TestTaskContent } from './TestTaskContent'

import { createDetailedTestTask, publishTestTask } from '@/features/admin-panel/api/tasks'

type TestTaskModalProps = {
  isOpen: boolean
  onTaskCreated?: (task: DetailedTestTask) => void
  onClose: () => void
}

export function TestTaskModal({ isOpen, onTaskCreated, onClose }: TestTaskModalProps) {
  const form = useTestTaskForm()
  const [isSaving, setIsSaving] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)

  const handleClose = () => {
    form.reset()

    onClose()
  }

  const handleSaveDraft = async () => {
    if (!form.validate()) {
      return
    }

    try {
      setIsSaving(true)
      const testTask = await createDetailedTestTask(getTestTaskRequest(form.values))
      onTaskCreated?.(testTask)
      handleClose()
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
      const testTask = await createDetailedTestTask(getTestTaskRequest(form.values))
      const publishedTask = await publishTestTask(testTask.id)
      onTaskCreated?.(publishedTask)
      handleClose()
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
    </CreateTaskModalLayout>
  )
}
