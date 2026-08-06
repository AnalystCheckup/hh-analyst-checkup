import { http, HttpResponse } from 'msw'

import type { SaveTestTaskAnswerResponse } from '../api/test-run.api'
import type { AssignedTestDetailDto } from '../types'

import { assignedTestDetailFixture, saveTestTaskAnswerResponseFixture } from './fixtures'

export const getAssignedTestHandler = http.get('*/tasks/assigned/test/:testId', () =>
  HttpResponse.json<AssignedTestDetailDto>(assignedTestDetailFixture),
)

export const saveTestTaskAnswerHandler = http.put('*/testTasksAnswers', () =>
  HttpResponse.json<SaveTestTaskAnswerResponse>(saveTestTaskAnswerResponseFixture),
)

export const submitTestHandler = http.patch(
  '*/testTasksAnswers/test/:testAssignmentId/submit',
  () => new HttpResponse(null, { status: 200 }),
)
