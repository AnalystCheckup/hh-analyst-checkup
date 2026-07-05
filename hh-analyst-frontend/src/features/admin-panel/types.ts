// сделать чтобы айдишники были привязаны к конкретному типу

export type Task = {
  id: number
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

export type FileResponse = {
  id: number
  originalName: string
  contentType: string
  sizeBytes: number
  uploadedAt: string
  url: string
}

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
