import { useState } from 'react'
import {
  ActionBar,
  BottomSheet,
  Button,
  Flex,
  Modal,
  Tag,
  Text,
  useBreakpoint,
} from '@hh.ru/magritte-ui'
import { CrossOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { archiveOpenTask } from '../../api/tasks'
import { statusView } from '../../model/constants'
import type { OpenTaskFormValues } from '../../model/openTaskTypes'
import { useOpenTaskEditor } from '../../model/useOpenTaskEditor'
import type { DetailedTask, Task } from '../../types'
import { CreateTaskModalContent } from '../CreateTaskModal'

import { TaskDetailsView } from './TaskDetailsView'

import type { OpenTaskId } from '@/shared/types/ids'

type TaskFormProps = {
  isOpen: boolean
  onClose: () => void
  task: Task | null
  isSaving: boolean
  isPublishing: boolean
  fileUploadProgress?: number | null
  onSave: (taskId: OpenTaskId, values: OpenTaskFormValues) => Promise<DetailedTask>
  onPublish: (taskId: OpenTaskId, values: OpenTaskFormValues) => Promise<DetailedTask>
  onTaskUpdated: (task: Task) => void
}

export function TaskForm({
  isOpen,
  onClose,
  task,
  isSaving,
  isPublishing,
  fileUploadProgress = null,
  onSave,
  onPublish,
  onTaskUpdated,
}: TaskFormProps) {
  const isMobile = useBreakpoint().isMobile
  const [isArchiving, setIsArchiving] = useState(false)
  const editor = useOpenTaskEditor({ isOpen, task, onSave, onPublish })

  const handleSave = async () => {
    const isSaved = await editor.save()

    if (isSaved) {
      onClose()
    }
  }

  const handleArchive = async () => {
    if (editor.detailedTask?.status !== 'PUBLISHED') {
      return
    }

    try {
      setIsArchiving(true)
      onTaskUpdated(await archiveOpenTask(editor.detailedTask.id))
      onClose()
    } finally {
      setIsArchiving(false)
    }
  }

  const handlePublish = async () => {
    const publishedTask = await editor.publish()

    if (publishedTask) {
      onTaskUpdated(publishedTask)
      onClose()
    }
  }

  if (!task) {
    return null
  }

  const title = `Задача №${task.id.toString()}`
  const status = statusView[editor.detailedTask?.status ?? task.status]
  const headerTitle = (
    <Flex align="center" gap={24} wrap="wrap">
      <Text typography={isMobile ? 'title-3-semibold' : 'title-4-semibold'}>{title}</Text>
      <Tag size="large" style={status.style}>
        {status.label}
      </Tag>
    </Flex>
  )
  const canArchive = editor.detailedTask?.status === 'PUBLISHED'
  const isDraftActionDisabled = isSaving || isPublishing
  const footer =
    editor.isFormReady || canArchive ? (
      <ActionBar
        type="horizontal"
        showDivider={false}
        secondaryActions={
          editor.isFormReady ? (
            <Button
              mode="secondary"
              style="neutral"
              aria-label="Сохранить изменения"
              disabled={isDraftActionDisabled}
              loading={isSaving}
              onClick={() => {
                void handleSave()
              }}
            >
              Сохранить изменения
            </Button>
          ) : undefined
        }
        primaryActions={
          editor.isFormReady ? (
            <Button
              mode="primary"
              style="accent"
              aria-label="Опубликовать задачу"
              disabled={isDraftActionDisabled}
              loading={isPublishing}
              onClick={() => {
                void handlePublish()
              }}
            >
              Опубликовать
            </Button>
          ) : (
            <Button
              mode="primary"
              style="accent"
              aria-label="Архивировать задачу"
              disabled={isArchiving}
              loading={isArchiving}
              onClick={() => {
                void handleArchive()
              }}
            >
              Архивировать
            </Button>
          )
        }
      />
    ) : null

  const content = (
    <>
      {editor.isLoading && <Text>Загружаем задачу...</Text>}

      {!editor.isLoading && editor.loadError && (
        <Flex direction="column" gap={8}>
          <Text typography="subtitle-1-semibold" color="negative">
            Не получилось открыть редактирование
          </Text>
          <Text color="secondary">{editor.loadError}</Text>
        </Flex>
      )}

      {editor.isFormReady && (
        <CreateTaskModalContent
          values={editor.values}
          errors={editor.errors}
          attachedFiles={editor.files}
          isAttachedFilesLoading={editor.isFilesLoading}
          deletingAttachedFileIds={editor.deletingFileIds}
          attachedFilesError={editor.filesError}
          fileUploadProgress={fileUploadProgress}
          onDeleteAttachedFile={(fileId) => {
            void editor.deleteAttachedFile(fileId)
          }}
          showFileEmptyStates
          submitMessage={editor.submitMessage}
          onChange={editor.handleChange}
        />
      )}

      {editor.isTaskReady && !editor.canEdit && editor.detailedTask && (
        <TaskDetailsView
          task={editor.detailedTask}
          files={editor.files}
          isFilesLoading={editor.isFilesLoading}
          filesError={editor.filesError}
        />
      )}
    </>
  )

  if (isMobile) {
    return (
      <BottomSheet
        visible={isOpen}
        showOverlay
        showDivider={false}
        onClose={onClose}
        footer={footer}
        header={
          <Flex justify="space-between" p={12} style={{ background: 'white' }}>
            {headerTitle}

            <CrossOutlinedSize24
              aria-label="close-task-form"
              initialColor="secondary"
              onClick={onClose}
              data-qa="close-task-form"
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
      onClose={onClose}
      visible={isOpen}
      actions={[
        <CrossOutlinedSize24
          key="close"
          aria-label="close-task-form"
          initialColor="secondary"
          onClick={onClose}
          data-qa="close-task-form"
        />,
      ]}
      title={headerTitle}
      footer={footer}
    >
      {content}
    </Modal>
  )
}
