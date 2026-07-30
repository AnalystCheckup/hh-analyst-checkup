import { http, HttpResponse } from 'msw'

import { getProfileUnauthorizedHandler } from '@app/providers/router/testing/handlers'
import {
  archiveOpenTaskHandler,
  archiveTestTaskHandler,
  createOpenTaskHandler,
  createTestTaskHandler,
  deleteTaskFileHandler,
  editOpenTaskHandler,
  getDetailedTaskHandler,
  getDetailedTestTaskHandler,
  getTaskFilesHandler,
  getTasksHandler,
  getTestTasksHandler,
  publishOpenTaskHandler,
  publishTestTaskHandler,
  updateTestTaskHandler,
  uploadTaskFileHandler,
} from '@features/admin-panel/testing/handlers'
import { adminProfileHandlers } from '@features/admin-profile/testing/handlers'
import { adminSettingsHandlers } from '@features/admin-settings/testing/handlers'
import { adminUsersHandlers } from '@features/admin-users/testing/handlers'

const adminPanelHandlers = [
  getTasksHandler,
  getTestTasksHandler,
  getDetailedTestTaskHandler,
  createTestTaskHandler,
  updateTestTaskHandler,
  publishTestTaskHandler,
  archiveTestTaskHandler,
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
  archiveTestTaskHandler,
  createOpenTaskHandler,
  createTestTaskHandler,
  deleteTaskFileHandler,
  editOpenTaskHandler,
  getDetailedTaskHandler,
  getDetailedTestTaskHandler,
  getTaskFilesHandler,
  getTasksHandler,
  getTestTasksHandler,
  publishOpenTaskHandler,
  publishTestTaskHandler,
  updateTestTaskHandler,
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
