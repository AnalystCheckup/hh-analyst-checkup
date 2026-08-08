import { http, HttpResponse } from 'msw'

import { getProfileUnauthorizedHandler } from '@app/providers/router/testing/handlers'
import { adminManagementHandlers } from '@features/admin-management/testing/handlers'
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
import {
  getAnswerNotFoundHandler,
  getAssignedOpenTaskHandler,
} from '@features/profile-open-tasks/testing/handlers'
import {
  getAnswerStatusNotFoundHandler,
  getAssignedTasksHandler,
  submitAllAnswersHandler,
} from '@features/profile-tasks/testing/handlers'
import { reviewTaskHandlers } from '@features/review-task/testing/handlers'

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
  ...adminManagementHandlers,
  ...adminProfileHandlers,
  ...adminSettingsHandlers,
]

const profileTasksHandlers = [
  getAssignedTasksHandler,
  getAnswerStatusNotFoundHandler,
  submitAllAnswersHandler,
]

const profileOpenTasksHandlers = [getAssignedOpenTaskHandler, getAnswerNotFoundHandler]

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

export {
  createOpenTaskAnswerHandler,
  deleteOpenTaskAnswerHandler,
  getAnswerNotFoundHandler,
  getAssignedOpenTaskHandler,
  updateOpenTaskAnswerHandler,
} from '@features/profile-open-tasks/testing/handlers'
export {
  createAnswerStatusHandler,
  createSubmitAllAnswersErrorHandler,
  getAnswerStatusNotFoundHandler,
  getAssignedTasksHandler,
  submitAllAnswersHandler,
} from '@features/profile-tasks/testing/handlers'

export const commonHandlers = [
  http.get('/health', () =>
    HttpResponse.json({
      status: 'ok',
    }),
  ),

  getProfileUnauthorizedHandler,
  ...adminPanelHandlers,
  ...profileTasksHandlers,
  ...profileOpenTasksHandlers,
  ...reviewTaskHandlers,
]
