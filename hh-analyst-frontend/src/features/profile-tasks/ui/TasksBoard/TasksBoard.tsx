import { useNavigate } from 'react-router'
import { Box, Button, Flex, Loader, Text } from '@hh.ru/magritte-ui'

import { useTasksBoard } from '../../model/useTasksBoard'
import type { CandidateTask } from '../../types'

import { SubmitTasksDialog } from './SubmitTasksDialog'
import { TaskListItem } from './TaskListItem'
import { TasksSummaryCard } from './TasksSummaryCard'

import './TasksBoard.scss'

export function TasksBoard() {
  const navigate = useNavigate()
  const {
    tasks,
    isLoading,
    error,
    totalCount,
    completedCount,
    isAllSubmitted,
    isSubmitting,
    submitError,
    dialogStage,
    openSubmitDialog,
    closeSubmitDialog,
    handleConfirmSubmit,
  } = useTasksBoard()

  const handleTaskAction = (task: CandidateTask) => {
    void navigate(`/profile/tasks/${task.taskId.toString()}`)
  }

  const handleGoToProfile = () => {
    void navigate('/profile')
  }

  if (isLoading) {
    return (
      <Flex justify="center" py={40}>
        <Loader size={24} aria-label="Загрузка заданий" />
      </Flex>
    )
  }

  if (error) {
    return (
      <Box aria-live="polite">
        <Text style="negative">{error}</Text>
      </Box>
    )
  }

  return (
    <Flex direction="column" gap={30} className="tasks-board">
      <TasksSummaryCard
        programTitle={'Отбор в школу аналитиков 2026'}
        deadline={'2026-07-11T23:59:00+03:00'}
        completedCount={completedCount}
        totalCount={totalCount}
      />

      <Flex direction="column" gap={16}>
        <Text typography="title-3-semibold" style="secondary">
          Задания
        </Text>

        {totalCount === 0 ? (
          <Text style="secondary">Пока нет назначенных заданий.</Text>
        ) : (
          <Flex direction="column" gap={16}>
            {tasks.map((task) => (
              <TaskListItem key={task.assignmentId} task={task} onAction={handleTaskAction} />
            ))}
          </Flex>
        )}
      </Flex>

      {isAllSubmitted ? null : (
        <Flex className="tasks-board__submit">
          <Button mode="primary" size="large" stretched onClick={openSubmitDialog}>
            Отправить все задания
          </Button>
        </Flex>
      )}

      <SubmitTasksDialog
        stage={dialogStage}
        completedCount={completedCount}
        totalCount={totalCount}
        isSubmitting={isSubmitting}
        error={submitError}
        onConfirm={handleConfirmSubmit}
        onCancel={closeSubmitDialog}
        onGoToProfile={handleGoToProfile}
      />
    </Flex>
  )
}
