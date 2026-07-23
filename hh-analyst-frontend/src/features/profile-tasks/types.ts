import type { AssignmentId, OpenTaskId } from '@/shared/types/ids'

export type CandidateOpenTaskResponse = {
  id: OpenTaskId
  title: string
  withCoding: boolean
  maxScore: number
}

export type AssignmentOpenTaskResponse = {
  assignmentId: AssignmentId
  openTaskResponse: CandidateOpenTaskResponse
}

export type TaskKind = 'WRITTEN' | 'CODE'

export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED'

export type SubmitTasksDialogStage = 'confirm' | 'incomplete' | 'success'

export type CandidateTask = {
  assignmentId: AssignmentId
  taskId: OpenTaskId
  kind: TaskKind
  title: string
  maxScore: number
  status: TaskStatus
}
