import { http, HttpResponse } from 'msw'

import { getProfileUnauthorizedHandler } from '@app/providers/router/testing/handlers'
import {
  archiveOpenTaskHandler,
  createOpenTaskHandler,
  deleteTaskFileHandler,
  editOpenTaskHandler,
  getDetailedTaskHandler,
  getTaskFilesHandler,
  getTasksHandler,
  getTestTasksHandler,
  publishOpenTaskHandler,
  uploadTaskFileHandler,
} from '@features/admin-panel/testing/handlers'
import { adminProfileHandlers } from '@features/admin-profile/testing/handlers'
import { adminSettingsHandlers } from '@features/admin-settings/testing/handlers'
import { adminUsersHandlers } from '@features/admin-users/testing/handlers'

const adminPanelHandlers = [
  getTasksHandler,
  getTestTasksHandler,
  getDetailedTaskHandler,
  createOpenTaskHandler,
  editOpenTaskHandler,
  publishOpenTaskHandler,
  archiveOpenTaskHandler,
  getTaskFilesHandler,
  uploadTaskFileHandler,
  deleteTaskFileHandler,

  ...adminUsersHandlers,
  ...adminProfileHandlers,
  ...adminSettingsHandlers,
]

export {
  archiveOpenTaskHandler,
  createOpenTaskHandler,
  deleteTaskFileHandler,
  editOpenTaskHandler,
  getDetailedTaskHandler,
  getTaskFilesHandler,
  getTasksHandler,
  getTestTasksHandler,
  publishOpenTaskHandler,
  uploadTaskFileHandler,
}

export const commonHandlers = [
  http.get('/health', () =>
    HttpResponse.json({
      status: 'ok',
    }),
  ),

  getProfileUnauthorizedHandler,
  ...adminPanelHandlers,
]
