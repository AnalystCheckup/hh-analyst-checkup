import type { Page } from '@playwright/test'

import type { ApiMock } from '../fixtures'

import {
  detailedTaskFixture,
  draftDetailedTask,
  publishedTask,
  tasksFixture,
  uploadedTaskFileFixture,
} from '@/features/admin-panel/testing/fixtures'
import type { DetailedTask, Task } from '@/features/admin-panel/types'

// ==================== МОКИ СПИСКА ЗАДАЧ ====================

export async function mockGetTasks(_page: Page, mockApi: ApiMock, tasks: Task[] = tasksFixture) {
  await mockApi.route(/\/admin\/openTasks(?:\?.*)?$/, async (route) => {
    if (route.request().method() !== 'GET') {
      await route.fallback()
      return
    }

    await route.fulfill({
      contentType: 'application/json',
      json: tasks,
      status: 200,
    })
  })
}

export async function mockGetDetailedTask(
  _page: Page,
  mockApi: ApiMock,
  task: DetailedTask = detailedTaskFixture,
) {
  await mockApi.get(`/admin/openTasks/${task.id.toString()}`, { body: task })
}

export async function mockGetDraftTask(_page: Page, mockApi: ApiMock) {
  await mockApi.get(`/admin/openTasks/${draftDetailedTask.id.toString()}`, {
    body: draftDetailedTask,
  })
}

export async function mockGetPublishedTask(_page: Page, mockApi: ApiMock) {
  await mockApi.get(`/admin/openTasks/${publishedTask.id.toString()}`, { body: publishedTask })
}

// ==================== МОКИ СОЗДАНИЯ ЗАДАЧ ====================

export async function mockCreateTask(
  _page: Page,
  mockApi: ApiMock,
  task: DetailedTask = detailedTaskFixture,
) {
  await mockApi.post('/admin/openTasks', { body: task })
}

export async function mockCreateAndPublishTask(_page: Page, mockApi: ApiMock) {
  const createdTask = detailedTaskFixture
  const publishedTaskResult = {
    ...detailedTaskFixture,
    status: 'PUBLISHED',
    publishedAt: '2026-06-15T15:35:00Z',
  }

  await mockApi.post('/admin/openTasks', { body: createdTask })
  await mockApi.post(`/admin/openTasks/${createdTask.id.toString()}/publish`, {
    body: publishedTaskResult,
  })
}

// ==================== МОКИ РЕДАКТИРОВАНИЯ ====================

export async function mockUpdateTask(
  _page: Page,
  mockApi: ApiMock,
  task: DetailedTask = detailedTaskFixture,
) {
  await mockApi.put(`/admin/openTasks/${task.id.toString()}`, { body: task })
}

// ==================== МОКИ ПУБЛИКАЦИИ ====================

export async function mockPublishTask(
  _page: Page,
  mockApi: ApiMock,
  task: DetailedTask = publishedTask,
) {
  await mockApi.post(`/admin/openTasks/${task.id.toString()}/publish`, { body: task })
}

// ==================== МОКИ АРХИВИРОВАНИЯ ====================

export async function mockArchiveTask(_page: Page, mockApi: ApiMock) {
  const archivedTask = {
    ...detailedTaskFixture,
    status: 'ARCHIVED',
    archivedAt: '2026-06-15T15:40:00Z',
  }
  await mockApi.post(`/admin/openTasks/${detailedTaskFixture.id.toString()}/archive`, {
    body: archivedTask,
  })
}

// ==================== МОКИ ФАЙЛОВ ====================

export async function mockGetTaskFiles(
  _page: Page,
  mockApi: ApiMock,
  files = [uploadedTaskFileFixture],
) {
  await mockApi.get(`/tasks/${detailedTaskFixture.id.toString()}/files`, { body: files })
}

export async function mockUploadFile(_page: Page, mockApi: ApiMock) {
  await mockApi.post(`/admin/tasks/${detailedTaskFixture.id.toString()}/files`, {
    body: uploadedTaskFileFixture,
    status: 201,
  })
}

export async function mockDeleteFile(_page: Page, mockApi: ApiMock) {
  await mockApi.delete(
    `/admin/tasks/${detailedTaskFixture.id.toString()}/files/${uploadedTaskFileFixture.id.toString()}`,
    { body: null },
  )
}

// ==================== ХЕЛПЕРЫ ДЛЯ UI ====================

export async function waitForPageLoaded(page: Page) {
  await page.waitForLoadState('domcontentloaded')
  await page.getByText('SQL-анализ').or(page.getByText('Задач пока нет')).waitFor()
}

export async function openTaskById(page: Page, taskId: number) {
  await page.getByText(taskId.toString()).click()
  await waitForPageLoaded(page)
}

export async function openCreateTaskModal(page: Page) {
  await page.getByRole('button', { name: 'Создать задачу' }).click()
  await waitForPageLoaded(page)
}
