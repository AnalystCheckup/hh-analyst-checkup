import type { TestId } from '@/shared/types/ids'

export type TestAnswerOption = {
  id: number
  text: string
}

export type TestTaskDto = {
  id: number
  title: string
  isMultiple: boolean
  score: number
  answerOptions: TestAnswerOption[]
}

export type AssignedTestTaskDto = {
  id: number
  testTask: TestTaskDto
  selectedOptionIds: number[]
}

export type TestRunStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'SUBMITTED'

export type BackendTestAssignmentStatus = 'ASSIGNED' | 'IN_PROGRESS' | 'FINISHED'

export type AssignedTestDetailDto = {
  id: TestId
  durationMinutesOfTest: number
  status: BackendTestAssignmentStatus
  startedAt: string
  expiresAt: string
  tasks: AssignedTestTaskDto[]
}

export type SelectedAnswers = Record<number, number[]>
