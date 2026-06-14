export type Task = {
  id: number
  title: string
  shortDescription: string
  type: Type
  maxScore: number
  status: Status
  createdAt: string
  publishedAt: string
  archivedAt: string
}

export type DetailedTask = Task & {
  conditionText: string
  markingScheme: string
  updatedAt: string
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
