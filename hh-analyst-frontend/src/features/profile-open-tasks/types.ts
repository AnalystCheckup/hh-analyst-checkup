import type { StoredFile } from '@/shared/types/file'
import type { AnswerId, AssignmentId, FileId, OpenTaskId } from '@/shared/types/ids'

export type TaskKind = 'WRITTEN' | 'CODE'

export type TaskMaterialFile = StoredFile

export type AnswerFile = {
  id: FileId
  originalName: string
  uploadedAt: string
  url: string
}

export type AnswerStatus = 'DRAFT' | 'SUBMITTED' | 'DELETED'

export type TaskDetail = {
  assignmentId: AssignmentId
  taskId: OpenTaskId
  kind: TaskKind
  title: string
  maxScore: number
  description: string
  materials: TaskMaterialFile[]
  answerId: AnswerId | null
  answerStatus: AnswerStatus | null
  answerFiles: AnswerFile[]
}
