import { useNavigate } from 'react-router'
import { Box, Button, Flex, Loader, Text } from '@hh.ru/magritte-ui'

import { useTaskDetail } from '../../model/useTaskDetail'

import { TaskAnswerUpload } from './TaskAnswerUpload'
import { TaskDetailHeader } from './TaskDetailHeader'
import { TaskMaterialsList } from './TaskMaterialsList'

import './TaskDetailCard.scss'

import type { TaskId } from '@/shared/types/ids'

type TaskDetailCardProps = {
  openTaskId: TaskId
}

export function TaskDetailCard({ openTaskId }: TaskDetailCardProps) {
  const navigate = useNavigate()
  const {
    detail,
    existingFiles,
    stagedFiles,
    isLoading,
    isSaving,
    isReadOnly,
    hasPendingChanges,
    error,
    handleAddFiles,
    handleRemoveExistingFile,
    handleRemoveStagedFile,
    handleSave,
  } = useTaskDetail(openTaskId)

  if (isLoading) {
    return (
      <Flex justify="center" py={40}>
        <Loader size={24} aria-label="Загрузка задания" />
      </Flex>
    )
  }

  if (!detail) {
    return (
      <Box className="task-detail-card">
        <Text style="negative">{error ?? 'Не удалось загрузить задание.'}</Text>
      </Box>
    )
  }

  const handleSaveClick = () => {
    void handleSave().then((saved) => {
      if (saved) {
        void navigate('/profile/tasks')
      }
    })
  }

  return (
    <Flex direction="column" gap={24} className="task-detail-card">
      <TaskDetailHeader detail={detail} />

      <TaskMaterialsList files={detail.materials} />

      {error ? (
        <Box aria-live="polite">
          <Text style="negative">{error}</Text>
        </Box>
      ) : null}

      <TaskAnswerUpload
        kind={detail.kind}
        existingFiles={existingFiles}
        stagedFiles={stagedFiles}
        isSaving={isSaving}
        isReadOnly={isReadOnly}
        onAddFiles={handleAddFiles}
        onRemoveExistingFile={handleRemoveExistingFile}
        onRemoveStagedFile={handleRemoveStagedFile}
      />

      {!isReadOnly && (
        <Flex justify="end">
          <Button
            mode="primary"
            size="large"
            loading={isSaving}
            disabled={isSaving || !hasPendingChanges}
            onClick={handleSaveClick}
          >
            Сохранить
          </Button>
        </Flex>
      )}
    </Flex>
  )
}
