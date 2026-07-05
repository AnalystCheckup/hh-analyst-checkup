import { useState } from 'react'
import { BottomSheet, Flex, Modal, Text, useBreakpoint } from '@hh.ru/magritte-ui'
import { CrossOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { OPEN_TASK_FORM_INITIAL_VALUES } from '../../model/openTaskForm'
import type { OpenTaskFormValues, OpenTaskValidationErrors } from '../../model/openTaskTypes'
import { validateOpenTaskForPublish, validateOpenTaskForSave } from '../../model/openTaskValidation'
import type { Type } from '../../types'

import { CreateTaskModalContent } from './CreateTaskModalContent'
import { CreateTaskModalFooter } from './CreateTaskModalFooter'
import { TestTaskPlaceholder } from './TestTaskPlaceholder'

type CreateTaskModalProps = {
  isOpen: boolean
  taskType: Type | null
  onClose: () => void
  onSaveDraft: (values: OpenTaskFormValues) => void
  onSubmit: (values: OpenTaskFormValues) => void
  isSaving?: boolean
  isPublishing?: boolean
  fileUploadProgress?: number | null
}

export function CreateTaskModal({
  isOpen,
  taskType,
  onClose,
  onSaveDraft,
  onSubmit,
  isSaving = false,
  isPublishing = false,
  fileUploadProgress = null,
}: CreateTaskModalProps) {
  const isMobile = useBreakpoint().isMobile
  const [values, setValues] = useState<OpenTaskFormValues>(OPEN_TASK_FORM_INITIAL_VALUES)
  const [errors, setErrors] = useState<OpenTaskValidationErrors>({})
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)
  const typedValues = {
    ...values,
    taskType: taskType ?? values.taskType,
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

  const handleChange = (nextValues: OpenTaskFormValues) => {
    setValues(nextValues)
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

  const footer =
    taskType === 'OPEN' ? (
      <CreateTaskModalFooter
        onSaveDraft={handleSaveDraft}
        onSubmit={handleSubmit}
        isSaving={isSaving}
        isPublishing={isPublishing}
      />
    ) : null
  const content =
    taskType === 'OPEN' ? (
      <CreateTaskModalContent
        values={typedValues}
        errors={errors}
        submitMessage={submitMessage}
        fileUploadProgress={fileUploadProgress}
        onChange={handleChange}
      />
    ) : taskType === 'MCQ' ? (
      <TestTaskPlaceholder />
    ) : null

  if (isMobile) {
    return (
      <BottomSheet
        visible={isOpen}
        showOverlay
        onClose={handleClose}
        showDivider={false}
        footer={footer ?? undefined}
        header={
          <Flex justify="space-between" p={12} style={{ background: 'white' }}>
            <Text typography="title-3-semibold">Создание задачи</Text>

            <CrossOutlinedSize24
              aria-label="close-task-form"
              initialColor="secondary"
              onClick={handleClose}
            />
          </Flex>
        }
      >
        <Flex direction="column" gap={8} pt={16} pb={footer ? 120 : 24}>
          {content}
        </Flex>
      </BottomSheet>
    )
  }

  return (
    <Modal
      visible={isOpen}
      size="large"
      onClose={handleClose}
      actions={[
        <CrossOutlinedSize24
          key="close"
          aria-label="close-task-form"
          initialColor="secondary"
          onClick={handleClose}
          data-qa="close-task-form"
        />,
      ]}
      height={'full-screen'}
      title="Создание задачи"
      footer={footer ?? undefined}
    >
      {content}
    </Modal>
  )
}
