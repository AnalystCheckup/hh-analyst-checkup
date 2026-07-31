import { ActionBar, Button, Flex, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import { useTestTaskDraftEditor } from '../../model/useTestTaskDraftEditor'
import type { DetailedTestTask } from '../../types'
import { TestTaskContent } from '../CreateTaskModal'

import { TestTaskModalLayout } from './TestTaskModalLayout'

type TestTaskDraftModalProps = {
  isOpen: boolean
  task: DetailedTestTask
  onTaskUpdated: (task: DetailedTestTask) => void
  onClose: () => void
}

export function TestTaskDraftModal({
  isOpen,
  task,
  onTaskUpdated,
  onClose,
}: TestTaskDraftModalProps) {
  const isMobile = useBreakpoint().isMobile
  const editor = useTestTaskDraftEditor(task)

  const handleSave = async () => {
    const updatedTask = await editor.save()

    if (updatedTask) {
      onTaskUpdated(updatedTask)
      onClose()
    }
  }

  const handlePublish = async () => {
    const publishedTask = await editor.publish()

    if (publishedTask) {
      onTaskUpdated(publishedTask)
      onClose()
    }
  }

  const footer = (
    <ActionBar
      type={isMobile ? 'vertical' : 'horizontal'}
      padding={isMobile ? 12 : 24}
      vertPadding={isMobile ? 12 : 24}
      showDivider={false}
      secondaryActions={
        <Button
          mode="secondary"
          style="neutral"
          disabled={editor.isSubmitting}
          loading={editor.isSaving}
          onClick={() => {
            void handleSave()
          }}
        >
          Сохранить изменения
        </Button>
      }
      primaryActions={
        <Button
          mode="primary"
          style="accent"
          disabled={editor.isSubmitting}
          loading={editor.isPublishing}
          onClick={() => {
            void handlePublish()
          }}
        >
          Опубликовать
        </Button>
      }
    />
  )

  return (
    <TestTaskModalLayout isOpen={isOpen} task={task} footer={footer} onClose={onClose}>
      <Flex direction="column" gap={16}>
        <TestTaskContent form={editor.form} />
        {editor.submitError ? (
          <Text color="negative" role="alert">
            {editor.submitError}
          </Text>
        ) : null}
      </Flex>
    </TestTaskModalLayout>
  )
}
