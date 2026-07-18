import type { StoredFile } from '@/shared/types/file'
import type { AssignmentId, OpenTaskId } from '@/shared/types/ids'

export type TaskKind = 'WRITTEN' | 'CODE'

export type TaskDetailFile = StoredFile

export type TaskDetail = {
  assignmentId: AssignmentId
  taskId: OpenTaskId
  kind: TaskKind
  title: string
  maxScore: number
  description: string
  meta: string
  materials: TaskDetailFile[]
  answerFiles: TaskDetailFile[]
}
