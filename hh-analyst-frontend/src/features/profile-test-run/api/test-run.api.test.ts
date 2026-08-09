import { server } from '@tests/msw/server'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'

import {
  assignedTestDetailFixture,
  saveTestTaskAnswerResponseFixture,
  testIdFixture,
} from '../testing/fixtures'

import { saveTestTaskAnswer, startAssignedTest, submitTest } from './test-run.api'

describe('test-run.api', () => {
  it('startAssignedTest запрашивает тест по его id', async () => {
    server.use(
      http.get('*/tasks/assigned/test/:testId', ({ params }) => {
        expect(params.testId).toBe(testIdFixture.toString())

        return HttpResponse.json(assignedTestDetailFixture)
      }),
    )

    const result = await startAssignedTest(testIdFixture)

    expect(result).toEqual(assignedTestDetailFixture)
  })

  it('saveTestTaskAnswer отправляет PUT с идентификатором назначения и выбранными вариантами', async () => {
    let requestBody: unknown

    server.use(
      http.put('*/testTasksAnswers', async ({ request }) => {
        requestBody = await request.json()

        return HttpResponse.json(saveTestTaskAnswerResponseFixture)
      }),
    )

    const result = await saveTestTaskAnswer({ testTaskAssignmentId: 9001, selectedOptionIds: [2] })

    expect(requestBody).toEqual({ testTaskAssignmentId: 9001, selectedOptionIds: [2] })
    expect(result).toEqual(saveTestTaskAnswerResponseFixture)
  })

  it('submitTest отправляет PATCH на завершение теста по его id', async () => {
    let called = false

    server.use(
      http.patch('*/testTasksAnswers/test/:testAssignmentId/submit', ({ params }) => {
        called = true
        expect(params.testAssignmentId).toBe(testIdFixture.toString())

        return new HttpResponse(null, { status: 200 })
      }),
    )

    await submitTest(testIdFixture)

    expect(called).toBe(true)
  })

  it('пробрасывает ошибку backend при startAssignedTest', async () => {
    server.use(
      http.get('*/tasks/assigned/test/:testId', () =>
        HttpResponse.json(
          { status: 404, error: 'Not Found', message: 'Тест не найден', path: '', fieldErrors: [] },
          { status: 404 },
        ),
      ),
    )

    await expect(startAssignedTest(testIdFixture)).rejects.toMatchObject({
      response: { status: 404 },
    })
  })
})
