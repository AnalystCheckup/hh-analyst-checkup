import { Avatar, Button, Flex, Tag, Text } from '@hh.ru/magritte-ui'
import { ArrowRightOutlinedSize16, PenSquareOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { TASK_KIND_META, TASK_STATUS_ACTION_LABEL } from '../../lib/taskView'
import type { CandidateTask } from '../../types'

import { TASK_KIND_ICON } from './taskKindIcon'

import './TaskListItem.scss'

type TaskListItemProps = {
  task: CandidateTask
  onAction: (task: CandidateTask) => void
}

export function TaskListItem({ task, onAction }: TaskListItemProps) {
  const kindMeta = TASK_KIND_META[task.kind]
  const isInProgress = task.status === 'IN_PROGRESS'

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
      <Flex align={{ xs: 'start', m: 'center' }} gap={16}>
        <Avatar
          mode="icon"
          icon={TASK_KIND_ICON[task.kind]}
          style={kindMeta.avatarStyle}
          shapeCircle
          size={48}
          aria-label={kindMeta.label}
        />

        <Flex direction="column" gap={8}>
          <Flex align="center" gap={8} wrap="wrap">
            <span className="task-list-item__type-badge">
              <Text typography="label-3-regular" style="constant">
                {kindMeta.label}
              </Text>
            </span>
            <Tag size="medium" style="neutral">
              {task.meta}
            </Tag>
          </Flex>

          <Text typography="title-4-semibold">{task.title}</Text>
          <Text typography="label-2-regular" style="secondary">
            {task.description}
          </Text>
        </Flex>
      </Flex>

      {isInProgress ? (
        <Button
          mode="primary"
          size="medium"
          icon={<PenSquareOutlinedSize24 initialColor="contrast" />}
          onClick={handleClick}
        >
          {TASK_STATUS_ACTION_LABEL[task.status]}
        </Button>
      ) : (
        <Button mode="primary" size="medium" style="accent" onClick={handleClick}>
          <Flex align="center" gap={6}>
            {TASK_STATUS_ACTION_LABEL[task.status]}
            <ArrowRightOutlinedSize16 initialColor="contrast" />
          </Flex>
        </Button>
      )}
    </Flex>
  )
}
