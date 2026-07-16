export type TaskKind = 'WRITTEN' | 'CODE'

export type TaskDetailFile = {
  id: number
  name: string
  sizeBytes: number
  url: string
}

export type TaskDetail = {
  assignmentId: number
  taskId: number
  kind: TaskKind
  title: string
  maxScore: number
  description: string
  meta: string
  materials: TaskDetailFile[]
  answerFiles: TaskDetailFile[]
}
