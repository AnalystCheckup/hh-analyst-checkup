import { http, HttpResponse } from 'msw'

import { assignedWrittenOpenTaskFixture, draftAnswerFixture } from './fixtures'

export const getAssignedOpenTaskHandler = http.get('*/tasks/assigned/openTasks/:openTaskId', () =>
  HttpResponse.json(assignedWrittenOpenTaskFixture),
)

export const getAnswerNotFoundHandler = http.get(
  '*/openTasksAnswers/assignment/:assignmentId',
  () =>
    HttpResponse.json(
      { status: 0, error: 'Not Found', message: 'Ответ не найден', path: '', fieldErrors: [] },
      { status: 404 },
    ),
)

export const createOpenTaskAnswerHandler = http.post('*/openTasksAnswers', () =>
  HttpResponse.json(draftAnswerFixture, { status: 201 }),
)

export const updateOpenTaskAnswerHandler = http.put('*/openTasksAnswers', () =>
  HttpResponse.json(draftAnswerFixture),
)

export const deleteOpenTaskAnswerHandler = http.delete(
  '*/openTasksAnswers/:answerId',
  () => new HttpResponse(null, { status: 204 }),
)
