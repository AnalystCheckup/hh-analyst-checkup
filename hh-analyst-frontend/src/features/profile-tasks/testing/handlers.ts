import { http, HttpResponse } from 'msw'

import type { AnswerStatus } from '../api/tasks.api'

import { assignedTasksFixture } from './fixtures'

export const getAssignedTasksHandler = http.get('*/tasks/assigned', () =>
  HttpResponse.json(assignedTasksFixture),
)

export const getAnswerStatusNotFoundHandler = http.get(
  '*/openTasksAnswers/assignment/:assignmentId',
  () =>
    HttpResponse.json(
      { status: 0, error: 'Not Found', message: 'Ответ не найден', path: '', fieldErrors: [] },
      { status: 404 },
    ),
)

export const submitAllAnswersHandler = http.patch('*/openTasksAnswers/submit', () => {
  return new HttpResponse(null, { status: 204 })
})

type AnswerStatusByAssignmentId = Record<string, AnswerStatus>

/** Позволяет задать статус ответа отдельно по каждому assignmentId в конкретном тесте. */
export const createAnswerStatusHandler = (statusByAssignmentId: AnswerStatusByAssignmentId) =>
  http.get('*/openTasksAnswers/assignment/:assignmentId', ({ params }) => {
    const status = statusByAssignmentId[String(params.assignmentId)]

    if (!status) {
      return HttpResponse.json(
        { status: 0, error: 'Not Found', message: 'Ответ не найден', path: '', fieldErrors: [] },
        { status: 404 },
      )
    }

    return HttpResponse.json({ status })
  })

export const createSubmitAllAnswersErrorHandler = (status: number, message: string) =>
  http.patch('*/openTasksAnswers/submit', () =>
    HttpResponse.json({ status, error: 'Error', message, path: '', fieldErrors: [] }, { status }),
  )
