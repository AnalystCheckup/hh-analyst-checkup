import type { AnswerStatus } from '../api/tasks.api'
import type {
  AssignmentOpenTaskResponse,
  CandidateTask,
  CandidateTestResponse,
  CandidateTestTask,
  TaskKind,
  TaskStatus,
} from '../types'

function toTaskStatus(answerStatus: AnswerStatus | null): TaskStatus {
  if (answerStatus === 'SUBMITTED') {
    return 'SUBMITTED'
  }
  if (answerStatus === 'DRAFT') {
    return 'IN_PROGRESS'
  }

  return 'NOT_STARTED'
}

export function mapAssignedTaskToCandidateTask(
  dto: AssignmentOpenTaskResponse,
  answerStatus: AnswerStatus | null,
): CandidateTask {
  const kind: TaskKind = dto.openTaskResponse.withCoding ? 'CODE' : 'WRITTEN'

  return {
    assignmentId: dto.assignmentId,
    taskId: dto.openTaskResponse.id,
    kind,
    title: dto.openTaskResponse.title,
    maxScore: dto.openTaskResponse.maxScore,
    status: toTaskStatus(answerStatus),
  }
}

export function mapTestResponseToCandidateTestTask(dto: CandidateTestResponse): CandidateTestTask {
  return {
    testId: dto.id,
    status: dto.status,
    questionsCount: dto.countTasksForTest,
    durationMinutes: dto.durationMinutesOfTest,
  }
}
