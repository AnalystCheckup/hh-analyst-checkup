import { Box, Flex, Loader, Text } from '@hh.ru/magritte-ui'

import { useTaskDetail } from '../../model/useTaskDetail'

import { TaskAnswerUpload } from './TaskAnswerUpload'
import { TaskDetailHeader } from './TaskDetailHeader'
import { TaskMaterialsList } from './TaskMaterialsList'

import './TaskDetailCard.scss'

import type { AssignmentId } from '@/shared/types/ids'

type TaskDetailCardProps = {
  assignmentId: AssignmentId
}

export function TaskDetailCard({ assignmentId }: TaskDetailCardProps) {
  const { detail, isLoading, isUploading, deletingId, error, handleUpload, handleDelete } =
    useTaskDetail(assignmentId)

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
        <Text style="negative">Не удалось загрузить задание.</Text>
      </Box>
    )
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
        files={detail.answerFiles}
        isUploading={isUploading}
        deletingId={deletingId}
        onUpload={handleUpload}
        onDelete={handleDelete}
      />
    </Flex>
  )
}
