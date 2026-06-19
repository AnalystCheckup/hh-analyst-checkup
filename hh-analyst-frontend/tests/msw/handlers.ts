import { http, HttpResponse } from 'msw'

import { getDetailedTaskHandler, getTasksHandler } from '@features/admin-panel/testing/handlers'

export const commonHandlers = [
  http.get('/health', () =>
    HttpResponse.json({
      status: 'ok',
    }),
  ),

  getDetailedTaskHandler,
  getTasksHandler,
]
