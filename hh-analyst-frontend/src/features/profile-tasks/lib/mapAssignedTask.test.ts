import { describe, expect, it } from 'vitest'

import { assignedCodeTaskFixture, assignedWrittenTaskFixture } from '../testing/fixtures'

import { mapAssignedTaskToCandidateTask } from './mapAssignedTask'

describe('mapAssignedTaskToCandidateTask', () => {
  it('определяет вид задания по withCoding', () => {
    expect(mapAssignedTaskToCandidateTask(assignedWrittenTaskFixture, null).kind).toBe('WRITTEN')
    expect(mapAssignedTaskToCandidateTask(assignedCodeTaskFixture, null).kind).toBe('CODE')
  })

  it('переносит assignmentId, taskId, title и maxScore как есть', () => {
    const task = mapAssignedTaskToCandidateTask(assignedWrittenTaskFixture, null)

    expect(task.assignmentId).toBe(assignedWrittenTaskFixture.assignmentId)
    expect(task.taskId).toBe(assignedWrittenTaskFixture.openTaskResponse.id)
    expect(task.title).toBe(assignedWrittenTaskFixture.openTaskResponse.title)
    expect(task.maxScore).toBe(assignedWrittenTaskFixture.openTaskResponse.maxScore)
  })

  it('без ответа считает задание не начатым', () => {
    expect(mapAssignedTaskToCandidateTask(assignedWrittenTaskFixture, null).status).toBe(
      'NOT_STARTED',
    )
  })

  it('черновик (DRAFT) считает заданием в процессе', () => {
    expect(mapAssignedTaskToCandidateTask(assignedWrittenTaskFixture, 'DRAFT').status).toBe(
      'IN_PROGRESS',
    )
  })

  it('отправленный ответ (SUBMITTED) считает отправленным заданием', () => {
    expect(mapAssignedTaskToCandidateTask(assignedWrittenTaskFixture, 'SUBMITTED').status).toBe(
      'SUBMITTED',
    )
  })

  it('удалённый ответ (DELETED) считает не начатым заданием', () => {
    expect(mapAssignedTaskToCandidateTask(assignedWrittenTaskFixture, 'DELETED').status).toBe(
      'NOT_STARTED',
    )
  })
})
