import type { AssignmentOpenTaskResponse, CandidateTask, TaskKind } from '../types'

import { MOCK_TASK_DESCRIPTION, MOCK_TASK_META } from './taskView'

export function mapAssignedTaskToCandidateTask(dto: AssignmentOpenTaskResponse): CandidateTask {
  const kind: TaskKind = dto.openTaskResponse.withCoding ? 'CODE' : 'WRITTEN'

  return {
    assignmentId: dto.assignmentId,
    taskId: dto.openTaskResponse.id,
    kind,
    title: dto.openTaskResponse.title,
    maxScore: dto.openTaskResponse.maxScore,
    meta: MOCK_TASK_META[kind],
    description: MOCK_TASK_DESCRIPTION[kind],
    status: 'NOT_STARTED',
  }
}
