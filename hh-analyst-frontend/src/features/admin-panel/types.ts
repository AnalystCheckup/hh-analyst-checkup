import type { StoredFile } from '@/shared/types/file'
import type { OpenTaskId } from '@/shared/types/ids'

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

export type TaskFilters = {
  query?: string
  type?: Type
  status?: Status
  score?: number
}

export type Status = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
export type Type = 'OPEN' | 'MCQ'

export type Option<T> = {
  value: T
  text: string
}
