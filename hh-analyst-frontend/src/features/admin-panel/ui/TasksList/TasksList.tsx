import { Flex, Text } from '@hh.ru/magritte-ui'

import type { TaskListItem } from '../../types'
import { TaskElement } from '../TaskElement/TaskElement'

import { TasksListSkeleton } from './TasksListSkeleton'

import './TasksList.scss'

type TasksListProps = {
  tasks: TaskListItem[]
  chooseTask: (task: TaskListItem) => void
  isLoading: boolean
}

export function TasksList({ tasks, chooseTask, isLoading }: TasksListProps) {
  if (isLoading) {
    return <TasksListSkeleton />
  }

  return (
    <Flex
      direction="column"
      gap={12}
      align="center"
      minHeight={250}
      mb={15}
      justify={tasks.length === 0 ? 'center' : 'flex-start'}
    >
      {tasks.length > 0 ? (
        tasks.map((task) => (
          <TaskElement
            key={`${task.type}-${task.id.toString()}`}
            task={task}
            chooseTask={chooseTask}
          />
        ))
      ) : (
        <Text typography="subtitle-1-semibold">Задач пока нет</Text>
      )}
    </Flex>
  )
}
