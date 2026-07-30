import type { AvatarIconStyle } from '@hh.ru/magritte-ui'
import { Avatar, Flex, Tag, Text } from '@hh.ru/magritte-ui'

import type { TaskDetail, TaskKind } from '../../types'

import { TASK_KIND_ICON } from './taskKindIcon'

import './TaskDetailHeader.scss'

import { Markdown } from '@/shared/ui/Markdown'

type TaskKindDisplay = {
  label: string
  avatarStyle: AvatarIconStyle
  tag: string
}

const TASK_KIND_DISPLAY: Record<TaskKind, TaskKindDisplay> = {
  WRITTEN: { label: 'Логика и статистика', avatarStyle: 'tertiary', tag: '1 задание' },
  CODE: { label: 'Анализ датасета', avatarStyle: 'constant', tag: 'Python/SQL' },
}

type TaskDetailHeaderProps = {
  detail: TaskDetail
}

export function TaskDetailHeader({ detail }: TaskDetailHeaderProps) {
  const kindDisplay = TASK_KIND_DISPLAY[detail.kind]

  return (
    <Flex align="center" gap={16}>
      <Avatar
        mode="icon"
        icon={TASK_KIND_ICON[detail.kind]}
        style={kindDisplay.avatarStyle}
        shapeCircle
        size={48}
        aria-label={kindDisplay.label}
      />

      <Flex direction="column" gap={8}>
        <Flex align="center" gap={8}>
          <span className="task-detail-header__type-badge">
            <Text typography="label-3-regular" style="constant">
              {kindDisplay.label}
            </Text>
          </span>
          <Tag size="medium" style="neutral">
            {kindDisplay.tag}
          </Tag>
        </Flex>

        <Text typography="title-4-semibold">{detail.title}</Text>
        <Markdown className="task-detail-header__description">{detail.description}</Markdown>
      </Flex>
    </Flex>
  )
}
