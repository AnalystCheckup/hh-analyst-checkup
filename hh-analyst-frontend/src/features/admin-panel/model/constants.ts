import type { Option, Status, Type } from '../types'

export const TASK_TYPES: Array<Option<Type>> = [
  {
    value: 'OPEN',
    text: 'Открытая',
  },
  {
    value: 'MCQ',
    text: 'Тестовое',
  },
]

export const createTaskOptions: Array<Option<Type>> = [
  { value: 'OPEN', text: 'Открытая задача' },
  { value: 'MCQ', text: 'Тестовая задача' },
]

export const TASK_STATUSES: Array<Option<Status>> = [
  {
    value: 'DRAFT',
    text: 'Черновик',
  },
  {
    value: 'PUBLISHED',
    text: 'Опубликована',
  },
  {
    value: 'ARCHIVED',
    text: 'Архив',
  },
]

export const statusView: Record<
  Status,
  { label: string; style: 'positive' | 'neutral' | 'warning' }
> = {
  DRAFT: {
    label: 'Черновик',
    style: 'warning',
  },
  PUBLISHED: {
    label: 'Опубликована',
    style: 'positive',
  },
  ARCHIVED: {
    label: 'Архивирована',
    style: 'neutral',
  },
}
