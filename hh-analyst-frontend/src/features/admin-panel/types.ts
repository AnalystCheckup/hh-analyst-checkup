import type { StoredFile } from '@/shared/types/file'
import type { SortDirection } from '@/shared/types/filters'
import type { OpenTaskId, TestTaskId } from '@/shared/types/ids'

export type Task = {
  id: OpenTaskId
  title: string
  withCoding: boolean
  maxScore: number
  status: Status
  createdAt: string
  publishedAt: string | null
  archivedAt: string | null
}

export type TestTask = {
  id: TestTaskId
  title: string
  isMultiple: boolean
  score: number
  status: Status
}

export type TestTasksResponse = {
  tasks: TestTask[]
}

export type TaskListItem = (Task & { type: 'OPEN' }) | (TestTask & { type: 'MCQ' })

export type DetailedTask = Task & {
  conditionText: string
  markingScheme: string
  updatedAt: string
}

export type CreateOpenTaskRequest = {
  title: string
  conditionText: string
  withCoding: boolean
  maxScore: number
  markingScheme: string
}

export type FileResponse = StoredFile

export type OpenTaskSubmitValues = {
  task: CreateOpenTaskRequest
  files?: File[]
}

export type PublishOpenTaskResult = {
  draft: DetailedTask
  files: FileResponse[]
  publishedTask: DetailedTask
}

type CommonTaskFilters = {
  title?: string
  status?: Status
  sortDirection?: SortDirection
  maxScoreFrom?: number
}

export type OpenTaskFilters = CommonTaskFilters & {
  type: 'OPEN'
  withCoding?: boolean
}

export type TestTaskFilters = CommonTaskFilters & {
  type: 'MCQ'
  isMultiple?: boolean
}

export type TaskFilters = OpenTaskFilters | TestTaskFilters

export type Status = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
export type Type = 'OPEN' | 'MCQ'

export type Option<T> = {
  value: T
  text: string
}
