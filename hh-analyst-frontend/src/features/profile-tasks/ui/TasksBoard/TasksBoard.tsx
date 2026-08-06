import { useNavigate } from 'react-router'
import { Box, Button, Flex, Loader, Text } from '@hh.ru/magritte-ui'

import { useTasksBoard } from '../../model/useTasksBoard'
import type { CandidateTask, CandidateTestTask } from '../../types'

import { SubmitTasksDialog } from './SubmitTasksDialog'
import { TaskListItem } from './TaskListItem'
import { TasksSummaryCard } from './TasksSummaryCard'
import { TestListItem } from './TestListItem'

import './TasksBoard.scss'

export function TasksBoard() {
  const navigate = useNavigate()
  const {
    items,
    deadline,
    isLoading,
    error,
    summaryTotalCount,
    summaryCompletedCount,
    canShowSubmitButton,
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

  const handleTestAction = (test: CandidateTestTask) => {
    const path =
      test.status === 'IN_PROGRESS'
        ? `/profile/tests/${test.testId.toString()}/run`
        : `/profile/tests/${test.testId.toString()}`

    void navigate(path)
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
        deadline={deadline}
        completedCount={summaryCompletedCount}
        totalCount={summaryTotalCount}
      />

      <Flex direction="column" gap={16}>
        <Text typography="title-3-semibold" style="secondary">
          Задания
        </Text>

        {items.length === 0 ? (
          <Text style="secondary">Пока нет назначенных заданий.</Text>
        ) : (
          <Flex direction="column" gap={16}>
            {items.map((item) =>
              item.type === 'TEST' ? (
                <TestListItem
                  key={`test-${item.data.testId.toString()}`}
                  test={item.data}
                  onAction={handleTestAction}
                />
              ) : (
                <TaskListItem
                  key={`task-${item.data.assignmentId.toString()}`}
                  task={item.data}
                  onAction={handleTaskAction}
                />
              ),
            )}
          </Flex>
        )}
      </Flex>

      {canShowSubmitButton ? (
        <Flex className="tasks-board__submit">
          <Button mode="primary" size="large" stretched onClick={openSubmitDialog}>
            Отправить все задания
          </Button>
        </Flex>
      ) : null}

      <SubmitTasksDialog
        stage={dialogStage}
        completedCount={summaryCompletedCount}
        totalCount={summaryTotalCount}
        isSubmitting={isSubmitting}
        error={submitError}
        onConfirm={handleConfirmSubmit}
        onCancel={closeSubmitDialog}
        onGoToProfile={handleGoToProfile}
      />
    </Flex>
  )
}
