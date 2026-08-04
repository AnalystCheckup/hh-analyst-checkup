import type { Locator } from '@playwright/test'

import { expect, test } from '../fixtures'
import {
  mockGetDraftTask,
  mockGetTaskFiles,
  mockGetTasks,
  waitForPageLoaded,
} from '../helpers/admin-panel'

import {
  detailedTaskFixture,
  draftDetailedTask,
  tasksFixture,
} from '@/features/admin-panel/testing/fixtures'
import type { CreateOpenTaskRequest, Task } from '@/features/admin-panel/types'
import { toId } from '@/shared/types/ids'

async function replaceText(locator: Locator, value: string) {
  await expect(async () => {
    await locator.fill(value)
    await locator.blur()
    await expect(locator).toHaveValue(value)
  }).toPass({ timeout: 5_000 })
}

test.describe('Admin Panel', () => {
  test('открывает создание администратора по query modal на странице задач', async ({
    page,
    mockApi,
  }) => {
    await mockGetTasks(page, mockApi)

    await page.goto('/admin-panel/tasks?modal=create-admin')

    await expect(page.getByRole('dialog', { name: 'Создать администратора' })).toBeVisible()
  })

  test('показывает список задач', async ({ page, mockApi }) => {
    await mockGetTasks(page, mockApi)

    await page.goto('/admin-panel')
    await waitForPageLoaded(page)

    await expect(page.getByText('SQL-анализ')).toBeVisible()
    await expect(page.getByText('JavaScript')).toBeVisible()
    await expect(page.getByText('С кодингом')).toBeVisible()
    await expect(page.getByText('Без кодинга')).toBeVisible()
    await expect(page.getByText('Опубликована')).toBeVisible()
  })

  test('показывает пустое состояние', async ({ page, mockApi }) => {
    await mockGetTasks(page, mockApi, [])

    await page.goto('/admin-panel')
    await waitForPageLoaded(page)

    await expect(page.getByText('Задач пока нет')).toBeVisible()
  })

  test('применяет фильтры открытых задач и сохраняет их в URL', async ({ page, mockApi }) => {
    await mockGetTasks(page, mockApi, tasksFixture)

    await page.goto('/admin-panel')
    await waitForPageLoaded(page)

    await page.getByRole('button', { name: 'Фильтры' }).click()

    const filtersDialog = page.getByRole('dialog', { name: 'Фильтры' })

    await expect(filtersDialog.getByText('Статус')).toBeVisible()
    await expect(filtersDialog.getByText('Сортировка')).toBeVisible()
    await expect(filtersDialog.getByText('Наличие кодинга')).toBeVisible()
    await expect(filtersDialog.getByText('Балл')).toBeVisible()

    await filtersDialog.getByText('Черновик', { exact: true }).click()
    await filtersDialog.getByText('Сначала старые', { exact: true }).click()
    await filtersDialog.getByText('Без кодинга', { exact: true }).click()
    await filtersDialog.getByRole('textbox', { name: 'От' }).fill('10')
    await page.getByRole('button', { name: 'Показать задачи' }).click()

    await expect(filtersDialog).toBeHidden()
    await expect(page).toHaveURL(
      '/admin-panel/tasks?type=open&status=DRAFT&sortDirection=ASC&maxScoreFrom=10&withCoding=false&page=1',
    )
  })

  test('позволяет ввести поисковый запрос', async ({ page, mockApi }) => {
    await mockGetTasks(page, mockApi, tasksFixture)

    await page.goto('/admin-panel')
    await waitForPageLoaded(page)

    const searchInput = page.locator('input').first()

    await searchInput.fill('SQL')

    await expect(searchInput).toHaveValue('SQL')
  })

  test('создает черновик открытой задачи', async ({ page, mockApi }) => {
    const createdTask = {
      ...detailedTaskFixture,
      id: toId(10, 'Task'),
      title: 'E2E новая открытая задача',
      conditionText: 'Описание условия для e2e сценария',
      maxScore: 77,
      markingScheme: 'Проверить корректность решения',
    }
    const listedTasks: Task[] = []

    await mockGetTasks(page, mockApi, listedTasks)
    await mockApi.route('/admin/openTasks', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.fallback()
        return
      }

      listedTasks.push(createdTask)

      await route.fulfill({
        contentType: 'application/json',
        json: createdTask,
        status: 200,
      })
    })

    await page.goto('/admin-panel')
    await waitForPageLoaded(page)

    await page.getByRole('button', { name: 'Создать задачу' }).click()
    await page.getByRole('button', { name: 'Открытая задача' }).click()

    const dialog = page.getByRole('dialog', { name: 'Создание задачи' })

    const titleInput = dialog.getByRole('textbox', { name: 'Название' })
    const conditionInput = dialog.getByRole('textbox', { name: 'Условие задачи' })
    const maxScoreInput = dialog.getByRole('textbox', { name: 'Максимальный балл' })
    const markingSchemeInput = dialog.getByRole('textbox', { name: 'Схема оценки' })

    await replaceText(titleInput, createdTask.title)
    await replaceText(conditionInput, createdTask.conditionText)
    await replaceText(maxScoreInput, createdTask.maxScore.toString())
    await replaceText(markingSchemeInput, createdTask.markingScheme)

    const createRequestPromise = page.waitForRequest(
      (request) =>
        request.method() === 'POST' && new URL(request.url()).pathname.endsWith('/admin/openTasks'),
    )

    await dialog.getByRole('button', { name: 'Сохранить как черновик' }).click()
    const createRequest = await createRequestPromise
    const createPayload = createRequest.postDataJSON() as CreateOpenTaskRequest

    await expect(page.locator('.table-row').filter({ hasText: createdTask.title })).toBeVisible()
    expect(createPayload).toEqual({
      title: createdTask.title,
      conditionText: createdTask.conditionText,
      withCoding: true,
      maxScore: createdTask.maxScore,
      markingScheme: createdTask.markingScheme,
    })
  })

  test('сохраняет изменения в черновике задачи', async ({ page, mockApi }) => {
    const updatedTask = {
      ...draftDetailedTask,
      title: 'E2E обновленная задача',
      conditionText: 'Обновленное условие для e2e сценария',
      maxScore: 88,
      markingScheme: 'Обновленная схема оценки',
    }
    const listedTasks: Task[] = [draftDetailedTask]

    await mockGetTasks(page, mockApi, listedTasks)
    await mockGetDraftTask(page, mockApi)
    await mockGetTaskFiles(page, mockApi, [])
    await mockApi.route(`/admin/openTasks/${draftDetailedTask.id.toString()}`, async (route) => {
      if (route.request().method() !== 'PUT') {
        await route.fallback()
        return
      }

      listedTasks.splice(0, listedTasks.length, updatedTask)

      await route.fulfill({
        contentType: 'application/json',
        json: updatedTask,
        status: 200,
      })
    })

    await page.goto('/admin-panel')
    await waitForPageLoaded(page)
    await page.getByText(draftDetailedTask.title).click()

    const dialog = page.getByRole('dialog', { name: `Задача №${draftDetailedTask.id.toString()}` })

    const titleInput = dialog.getByRole('textbox', { name: 'Название' })
    const conditionInput = dialog.getByRole('textbox', { name: 'Условие задачи' })
    const maxScoreInput = dialog.getByRole('textbox', { name: 'Максимальный балл' })
    const markingSchemeInput = dialog.getByRole('textbox', { name: 'Схема оценки' })

    await replaceText(titleInput, updatedTask.title)
    await replaceText(conditionInput, updatedTask.conditionText)
    await replaceText(maxScoreInput, updatedTask.maxScore.toString())
    await replaceText(markingSchemeInput, updatedTask.markingScheme)

    const updateRequestPromise = page.waitForRequest(
      (request) =>
        request.method() === 'PUT' &&
        new URL(request.url()).pathname.endsWith(
          `/admin/openTasks/${draftDetailedTask.id.toString()}`,
        ),
    )

    await dialog.getByRole('button', { name: 'Сохранить изменения' }).click()
    const updateRequest = await updateRequestPromise
    const updatePayload = updateRequest.postDataJSON() as CreateOpenTaskRequest

    await expect(dialog).toBeHidden()
    await expect(page.locator('.table-row').filter({ hasText: updatedTask.title })).toBeVisible()
    expect(updatePayload).toEqual({
      title: updatedTask.title,
      conditionText: updatedTask.conditionText,
      withCoding: updatedTask.withCoding,
      maxScore: updatedTask.maxScore,
      markingScheme: updatedTask.markingScheme,
    })
  })
})
