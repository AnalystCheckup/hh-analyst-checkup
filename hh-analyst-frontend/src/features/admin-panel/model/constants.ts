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
