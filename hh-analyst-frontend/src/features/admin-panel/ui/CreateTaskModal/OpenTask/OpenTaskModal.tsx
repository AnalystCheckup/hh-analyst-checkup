import { useState } from 'react'

import { OPEN_TASK_FORM_INITIAL_VALUES } from '../../../model/openTaskForm'
import type {
  OpenTaskFormPatch,
  OpenTaskFormValues,
  OpenTaskValidationErrors,
} from '../../../model/openTaskTypes'
import {
  validateOpenTaskForPublish,
  validateOpenTaskForSave,
} from '../../../model/openTaskValidation'
import { CreateTaskModalFooter } from '../CreateTaskModalFooter'
import { CreateTaskModalLayout } from '../CreateTaskModalLayout'

import { OpenTaskContent } from './OpenTaskContent'

type OpenTaskModalProps = {
  isOpen: boolean
  onClose: () => void
  onSaveDraft: (values: OpenTaskFormValues) => void
  onSubmit: (values: OpenTaskFormValues) => void
  isSaving?: boolean
  isPublishing?: boolean
  fileUploadProgress?: number | null
}

export function OpenTaskModal({
  isOpen,
  onClose,
  onSaveDraft,
  onSubmit,
  isSaving = false,
  isPublishing = false,
  fileUploadProgress = null,
}: OpenTaskModalProps) {
  const [values, setValues] = useState<OpenTaskFormValues>(OPEN_TASK_FORM_INITIAL_VALUES)
  const [errors, setErrors] = useState<OpenTaskValidationErrors>({})
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)
  const typedValues = {
    ...values,
    taskType: 'OPEN' as const,
  }

  const resetForm = () => {
    setValues(OPEN_TASK_FORM_INITIAL_VALUES)
    setErrors({})
    setSubmitMessage(null)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const handleChange = (patch: OpenTaskFormPatch) => {
    setValues((currentValues) => ({ ...currentValues, ...patch }))
    setSubmitMessage(null)
    setErrors({})
  }

  const handleSaveDraft = () => {
    const validation = validateOpenTaskForSave(typedValues)

    if (!validation.isValid) {
      setErrors(validation.errors)
      setSubmitMessage(validation.message)
      return
    }

    onSaveDraft(typedValues)
  }

  const handleSubmit = () => {
    const validation = validateOpenTaskForPublish(typedValues)

    if (!validation.isValid) {
      setErrors(validation.errors)
      setSubmitMessage(validation.message)
      return
    }

    onSubmit(typedValues)
  }

  return (
    <CreateTaskModalLayout
      isOpen={isOpen}
      onClose={handleClose}
      footer={
        <CreateTaskModalFooter
          onSaveDraft={handleSaveDraft}
          onSubmit={handleSubmit}
          isSaving={isSaving}
          isPublishing={isPublishing}
        />
      }
    >
      <OpenTaskContent
        values={typedValues}
        errors={errors}
        submitMessage={submitMessage}
        fileUploadProgress={fileUploadProgress}
        onChange={handleChange}
      />
    </CreateTaskModalLayout>
  )
}
