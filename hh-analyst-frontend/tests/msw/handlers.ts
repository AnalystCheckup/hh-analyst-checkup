import { http, HttpResponse } from 'msw'

import { getProfileUnauthorizedHandler } from '@app/providers/router/testing/handlers'
import { getDetailedTaskHandler, getTasksHandler } from '@features/admin-panel/testing/handlers'

export const commonHandlers = [
  http.get('/health', () =>
    HttpResponse.json({
      status: 'ok',
    }),
  ),
  getProfileUnauthorizedHandler,
  getDetailedTaskHandler,
  getTasksHandler,
]
