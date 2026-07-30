import { Avatar, Flex, Tag, Text } from '@hh.ru/magritte-ui'

import { TASK_KIND_META } from '../../lib/taskView'
import type { TaskDetail } from '../../types'

import { TASK_KIND_ICON } from './taskKindIcon'

import './TaskDetailHeader.scss'

import { Markdown } from '@/shared/ui/Markdown'

type TaskDetailHeaderProps = {
  detail: TaskDetail
}

export function TaskDetailHeader({ detail }: TaskDetailHeaderProps) {
  const kindMeta = TASK_KIND_META[detail.kind]

  return (
    <Flex align="center" gap={16}>
      <Avatar
        mode="icon"
        icon={TASK_KIND_ICON[detail.kind]}
        style={kindMeta.avatarStyle}
        shapeCircle
        size={48}
        aria-label={kindMeta.label}
      />

      <Flex direction="column" gap={8}>
        <Flex align="center" gap={8}>
          <span className="task-detail-header__type-badge">
            <Text typography="label-3-regular" style="constant">
              {kindMeta.label}
            </Text>
          </span>
          <Tag size="medium" style="neutral">
            {detail.meta}
          </Tag>
        </Flex>

        <Text typography="title-4-semibold">{detail.title}</Text>
        <Markdown className="task-detail-header__description">{detail.description}</Markdown>
      </Flex>
    </Flex>
  )
}
