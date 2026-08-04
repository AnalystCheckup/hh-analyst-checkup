import type { AvatarIconStyle } from '@hh.ru/magritte-ui'
import { Avatar, Box, Button, Flex, Tag, Text } from '@hh.ru/magritte-ui'
import { ArrowRightOutlinedSize16, PenSquareOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import type { CandidateTask, TaskKind, TaskStatus } from '../../types'

import { TASK_KIND_ICON } from './taskKindIcon'

import './TaskListItem.scss'

type TaskKindDisplay = {
  label: string
  avatarStyle: AvatarIconStyle
  tag: string
  description: string
}

const TASK_KIND_DISPLAY: Record<TaskKind, TaskKindDisplay> = {
  WRITTEN: {
    label: 'Логика и статистика',
    avatarStyle: 'tertiary',
    tag: '1 задание',
    description: 'Задание с текстовым ответом на открытый вопрос',
  },
  CODE: {
    label: 'Анализ датасета',
    avatarStyle: 'constant',
    tag: 'Python/SQL',
    description: 'Задание с загрузкой кода и объяснения решения',
  },
}

const TASK_STATUS_ACTION_LABEL: Record<TaskStatus, string> = {
  NOT_STARTED: 'Начать',
  IN_PROGRESS: 'Редактировать',
  SUBMITTED: 'Просмотреть',
}

type TaskListItemProps = {
  task: CandidateTask
  onAction: (task: CandidateTask) => void
}

export function TaskListItem({ task, onAction }: TaskListItemProps) {
  const kindDisplay = TASK_KIND_DISPLAY[task.kind]
  const isInProgress = task.status === 'IN_PROGRESS'
  const isSubmitted = task.status === 'SUBMITTED'

  const handleClick = () => {
    onAction(task)
  }

  return (
    <Flex
      direction={{ xs: 'column', m: 'row' }}
      align={{ xs: 'stretch', m: 'center' }}
      justify="space-between"
      gap={20}
      className="task-list-item"
    >
      <Flex direction="column" gap={0}>
        <Flex align="center" gap={16}>
          <Box width={48} />
          <Flex align="center" gap={8} wrap="wrap">
            <span className="task-list-item__type-badge">
              <Text typography="label-3-regular" style="constant">
                {kindDisplay.label}
              </Text>
            </span>
            <Tag size="medium" style="neutral">
              {kindDisplay.tag}
            </Tag>
          </Flex>
        </Flex>

        <Flex align="center" gap={16}>
          <Avatar
            mode="icon"
            icon={TASK_KIND_ICON[task.kind]}
            style={kindDisplay.avatarStyle}
            shapeCircle
            size={48}
            aria-label={kindDisplay.label}
          />
          <Text typography="title-4-semibold">{task.title}</Text>
        </Flex>

        <Flex align="center" gap={16}>
          <Box width={48} />
          <Text typography="label-2-regular" style="secondary">
            {kindDisplay.description}
          </Text>
        </Flex>
      </Flex>

      <Box width={200}>
        {isInProgress ? (
          <Button
            mode="primary"
            size="medium"
            stretched
            icon={<PenSquareOutlinedSize24 initialColor="contrast" />}
            onClick={handleClick}
          >
            {TASK_STATUS_ACTION_LABEL[task.status]}
          </Button>
        ) : isSubmitted ? (
          <Button mode="secondary" size="medium" stretched onClick={handleClick}>
            {TASK_STATUS_ACTION_LABEL[task.status]}
          </Button>
        ) : (
          <Button mode="primary" size="medium" style="accent" stretched onClick={handleClick}>
            <Flex align="center" justify="center" gap={6}>
              {TASK_STATUS_ACTION_LABEL[task.status]}
              <ArrowRightOutlinedSize16 initialColor="contrast" />
            </Flex>
          </Button>
        )}
      </Box>
    </Flex>
  )
}
