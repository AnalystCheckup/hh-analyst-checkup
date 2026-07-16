import type { AvatarIconStyle } from '@hh.ru/magritte-ui'

import type { TaskKind, TaskStatus } from '../types'

type TaskKindMeta = {
  label: string
  avatarStyle: AvatarIconStyle
}

export const TASK_KIND_META: Record<TaskKind, TaskKindMeta> = {
  WRITTEN: { label: 'Письменное', avatarStyle: 'tertiary' },
  CODE: { label: 'Код', avatarStyle: 'constant' },
}

export const TASK_STATUS_ACTION_LABEL: Record<TaskStatus, string> = {
  NOT_STARTED: 'Начать',
  IN_PROGRESS: 'Редактировать',
}

export const MOCK_TASK_META: Record<TaskKind, string> = {
  WRITTEN: '1 задание',
  CODE: 'Python/SQL',
}

export const MOCK_TASK_DESCRIPTION: Record<TaskKind, string> = {
  WRITTEN: 'Изучить датасет и подготовить отчет с гипотезами и метриками.',
  CODE: 'Реализовать функцию',
}

export const MOCK_PROGRAM_TITLE = 'Отбор в школу аналитиков 2026'
export const MOCK_DEADLINE = '2026-07-11T23:59:00+03:00'

export function formatDeadline(dateString: string): string {
  const date = new Date(dateString)

  const datePart = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    day: 'numeric',
    month: 'long',
  }).format(date)

  const timePart = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)

  return `${datePart}, ${timePart} по МСК`
}
