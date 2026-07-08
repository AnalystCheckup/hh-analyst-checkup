import type { ComponentType } from 'react'

import type { Option, Status, Type } from '../types'
import { TaskBasicInfoStep } from '../ui/CreateTaskModal/TaskBasicInfoStep'
import { TaskContentStep } from '../ui/CreateTaskModal/TaskContentStep'
import { TaskFilesStep } from '../ui/CreateTaskModal/TaskFilesStep'
import { TaskMarkingSchemeStep } from '../ui/CreateTaskModal/TaskMarkingSchemeStep'

import type { OpenTaskStepProps } from './openTaskTypes'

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

type CreateTaskStep = {
  key: string
  component: ComponentType<OpenTaskStepProps>
}

export const steps: CreateTaskStep[] = [
  { key: 'basicInfo', component: TaskBasicInfoStep },
  { key: 'content', component: TaskContentStep },
  { key: 'files', component: TaskFilesStep },
  { key: 'markingScheme', component: TaskMarkingSchemeStep },
]
