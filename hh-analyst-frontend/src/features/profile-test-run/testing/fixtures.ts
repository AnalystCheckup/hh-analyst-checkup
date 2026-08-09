import type { SaveTestTaskAnswerResponse } from '../api/test-run.api'
import type { AssignedTestDetailDto, AssignedTestTaskDto } from '../types'

import { toId } from '@/shared/types/ids'

export const testIdFixture = toId(701, 'Test')

const now = Date.now()

export const singleChoiceTaskFixture: AssignedTestTaskDto = {
  id: 9001,
  testTask: {
    id: 5001,
    title: 'Столица Франции',
    isMultiple: false,
    score: 10,
    answerOptions: [
      { id: 1, text: 'Берлин' },
      { id: 2, text: 'Париж' },
      { id: 3, text: 'Мадрид' },
    ],
  },
  selectedOptionIds: [],
}

export const multipleChoiceTaskFixture: AssignedTestTaskDto = {
  id: 9002,
  testTask: {
    id: 5002,
    title: 'Какие из перечисленных языков используются для frontend-разработки?',
    isMultiple: true,
    score: 20,
    answerOptions: [
      { id: 11, text: 'Python' },
      { id: 12, text: 'JavaScript' },
      { id: 13, text: 'TypeScript' },
    ],
  },
  selectedOptionIds: [],
}

export const assignedTestDetailFixture: AssignedTestDetailDto = {
  id: testIdFixture,
  durationMinutesOfTest: 60,
  status: 'IN_PROGRESS',
  startedAt: new Date(now - 5 * 60 * 1000).toISOString(),
  expiresAt: new Date(now + 55 * 60 * 1000).toISOString(),
  tasks: [singleChoiceTaskFixture, multipleChoiceTaskFixture],
}

export const saveTestTaskAnswerResponseFixture: SaveTestTaskAnswerResponse = {
  id: 8001,
  testTaskAssignmentId: singleChoiceTaskFixture.id,
  selectedOptionIds: [2],
  createdAt: '2026-08-06T12:05:00.000Z',
  updatedAt: '2026-08-06T12:05:00.000Z',
}
