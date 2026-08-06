import type { AssignmentId, TaskId, TestId } from '@/shared/types/ids'

export type CandidateOpenTaskResponse = {
  id: TaskId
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

export type TestAssignmentStatus = 'ASSIGNED' | 'IN_PROGRESS' | 'FINISHED'

export type SubmitTasksDialogStage = 'confirm' | 'incomplete' | 'success'

export type CandidateTask = {
  assignmentId: AssignmentId
  taskId: TaskId
  kind: TaskKind
  title: string
  maxScore: number
  status: TaskStatus
}

export type CandidateTestResponse = {
  id: TestId
  countTasksForTest: number
  durationMinutesOfTest: number
  status: TestAssignmentStatus
  startedAt: string | null
  expiresAt: string | null
}

export type CandidateTestTask = {
  testId: TestId
  status: TaskStatus
  questionsCount: number
  durationMinutes: number
  expiresAt: string | null
}
