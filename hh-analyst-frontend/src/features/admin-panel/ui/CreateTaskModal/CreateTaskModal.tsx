import type { OpenTaskFormValues } from '../../model/openTaskTypes'
import type { DetailedTestTask, Type } from '../../types'

import { CreateTaskModalLayout } from './CreateTaskModalLayout'
import { OpenTaskModal } from './OpenTask'
import { TestTaskModal } from './TestTask'

export type CreateTaskModalProps = {
  isOpen: boolean
  taskType: Type | null
  onClose: () => void
  onSaveDraft: (values: OpenTaskFormValues) => void | Promise<void>
  onSubmit: (values: OpenTaskFormValues) => void | Promise<void>
  onTestTaskCreated?: (task: DetailedTestTask) => void
  isSaving?: boolean
  isPublishing?: boolean
  fileUploadProgress?: number | null
}

export function CreateTaskModal(props: CreateTaskModalProps) {
  if (props.taskType === 'OPEN') {
    return <OpenTaskModal {...props} />
  }

  if (props.taskType === 'MCQ') {
    return (
      <TestTaskModal
        isOpen={props.isOpen}
        {...(props.onTestTaskCreated ? { onTaskCreated: props.onTestTaskCreated } : {})}
        onClose={props.onClose}
      />
    )
  }

  return (
    <CreateTaskModalLayout isOpen={props.isOpen} onClose={props.onClose}>
      {null}
    </CreateTaskModalLayout>
  )
}
