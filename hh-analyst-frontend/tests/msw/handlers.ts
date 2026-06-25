import { http, HttpResponse } from 'msw'

import { getDetailedTaskHandler, getTasksHandler } from '@features/admin-panel/testing/handlers'

export const commonHandlers = [
  http.get('/health', () =>
    HttpResponse.json({
      status: 'ok',
    }),
  ),
  http.get('http://localhost:8080/api/profile', () =>
    HttpResponse.json(
      {
        status: 401,
        error: 'Unauthorized',
        message: 'Authentication required',
        path: '/api/profile',
        fieldErrors: null,
      },
      { status: 401 },
    ),
  ),
  getDetailedTaskHandler,
  getTasksHandler,
]
