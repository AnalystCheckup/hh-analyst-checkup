import { useNavigate } from 'react-router'
import { Box, Button, Flex, Loader, Text } from '@hh.ru/magritte-ui'

import { MOCK_DEADLINE, MOCK_PROGRAM_TITLE } from '../../lib/taskView'
import { useTasksBoard } from '../../model/useTasksBoard'
import type { CandidateTask } from '../../types'

import { TaskListItem } from './TaskListItem'
import { TasksSummaryCard } from './TasksSummaryCard'

import './TasksBoard.scss'

export function TasksBoard() {
  const navigate = useNavigate()
  const { tasks, isLoading, error, totalCount, completedCount, handleSubmitAll } = useTasksBoard()

  const handleTaskAction = (task: CandidateTask) => {
    void navigate(`/profile/tasks/${task.assignmentId.toString()}`)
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
        programTitle={MOCK_PROGRAM_TITLE}
        deadline={MOCK_DEADLINE}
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

      <Flex className="tasks-board__submit">
        <Button mode="primary" size="large" stretched onClick={handleSubmitAll}>
          Отправить все задания
        </Button>
      </Flex>
    </Flex>
  )
}
