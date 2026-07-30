import type { StoredFile } from '@/shared/types/file'
import type { AssignmentId, TaskId } from '@/shared/types/ids'

export type TaskKind = 'WRITTEN' | 'CODE'

export type TaskDetailFile = StoredFile

export type TaskDetail = {
  assignmentId: AssignmentId
  taskId: TaskId
  kind: TaskKind
  title: string
  maxScore: number
  description: string
  meta: string
  materials: TaskDetailFile[]
  answerFiles: TaskDetailFile[]
}
