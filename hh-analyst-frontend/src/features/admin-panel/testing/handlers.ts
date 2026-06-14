import { http, HttpResponse } from 'msw'

import { detailedTaskFixture, tasksFixture } from './fixtures'

export const getTasksHandler = http.get('*/admin/tasks', () => HttpResponse.json(tasksFixture))

export const getDetailedTaskHandler = http.get('*/admin/tasks/:id', () =>
  HttpResponse.json(detailedTaskFixture),
)
