import type { StoredFile } from '@/shared/types/file'
import type { SortDirection } from '@/shared/types/filters'
import type { TaskId } from '@/shared/types/ids'

export type Task = {
  id: TaskId
  title: string
  withCoding: boolean
  maxScore: number
  status: Status
  createdAt: string
  publishedAt: string | null
  archivedAt: string | null
}

export type TestTask = {
  id: TaskId
  title: string
  isMultiple: boolean
  score: number
  status: Status
  createdAt: string
  updatedAt: string
  publishedAt: string | null
  archivedAt: string | null
}

export type TestTasksResponse = {
  tasks: TestTask[]
}

export type TestAnswerOption = {
  id: number
  text: string
  isCorrect: boolean
}

export type TestAnswerOptionRequest = {
  id?: number | null
  text: string
  isCorrect: boolean
}

export type TestTaskRequest = {
  title: string
  isMultiple: boolean
  score: number
  answerOptions: TestAnswerOptionRequest[]
}

export type DetailedTestTask = TestTask & {
  answerOptions: TestAnswerOption[]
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

export type TasksSearchParams = TaskFilters & {
  page?: number | undefined
}
