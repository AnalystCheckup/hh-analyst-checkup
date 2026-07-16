export type CandidateOpenTaskResponse = {
  id: number
  title: string
  withCoding: boolean
  maxScore: number
}

export type AssignmentOpenTaskResponse = {
  assignmentId: number
  openTaskResponse: CandidateOpenTaskResponse
}

export type TaskKind = 'WRITTEN' | 'CODE'

export type TaskStatus = 'NOT_STARTED' | 'IN_PROGRESS'

export type CandidateTask = {
  assignmentId: number
  taskId: number
  kind: TaskKind
  title: string
  maxScore: number
  meta: string
  description: string
  status: TaskStatus
}
