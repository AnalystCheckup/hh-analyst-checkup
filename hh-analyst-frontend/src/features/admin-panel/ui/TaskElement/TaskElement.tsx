import { Flex, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import { formatDate } from '../../lib/date'
import { extractTextStatus } from '../../lib/tasksExtractor'
import type { Task, TaskListItem } from '../../types'

import { InfoItem } from './InfoItem'

type TypeProps = {
  task: TaskListItem
  chooseTask: (task: Task) => void
}

export function TaskElement({ task, chooseTask }: TypeProps) {
  const isMobile = useBreakpoint().isMobile
  const isOpenTask = task.type === 'OPEN'

  return (
    <Flex
      direction={isMobile ? 'column' : 'row'}
      justify="space-between"
      align={isMobile ? 'stretch' : 'center'}
      className={`table-row${isOpenTask ? ' table-row--interactive' : ''}`}
      onClick={
        isOpenTask
          ? () => {
              chooseTask(task)
            }
          : undefined
      }
      p={20}
      width="100%"
      gap={isMobile ? 16 : 0}
    >
      <Flex direction="column" gap={4}>
        <Text typography="label-1-regular">{task.title}</Text>

        <Flex direction={isMobile ? 'column' : 'row'} gap={8}>
          <Flex direction={'row'} gap={8}>
            <Text style="secondary">{isOpenTask ? 'Открытая' : 'Тестовая'}</Text>
            <Text style="secondary">•</Text>
            <Text style="secondary">{extractTextStatus(task.status)}</Text>
          </Flex>
          {!isMobile && <Text style="secondary">•</Text>}
          <Text style="secondary">
            {isOpenTask
              ? task.withCoding
                ? 'С кодингом'
                : 'Без кодинга'
              : task.isMultiple
                ? 'Несколько ответов'
                : 'Один ответ'}
          </Text>
        </Flex>
      </Flex>

      <Flex
        direction={isMobile ? 'column' : 'row'}
        gap={isMobile ? 8 : 40}
        align={isMobile ? 'stretch' : 'center'}
      >
        <InfoItem label="Балл" value={String(isOpenTask ? task.maxScore : task.score)} />
        {isOpenTask && (
          <>
            <InfoItem label="Создана" value={formatDate(task.createdAt)} />
            <InfoItem label="Публикация" value={formatDate(task.publishedAt)} />
          </>
        )}
      </Flex>
    </Flex>
  )
}
