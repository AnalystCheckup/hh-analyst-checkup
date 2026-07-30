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
import type { CreateOpenTaskRequest } from '@/features/admin-panel/types'

test.describe('Admin Panel', () => {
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
      '/admin-panel/tasks?type=open&status=DRAFT&sortDirection=ASC&maxScoreFrom=10&withCoding=false',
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
      id: 10,
      title: 'E2E новая открытая задача',
      conditionText: 'Описание условия для e2e сценария',
      maxScore: 77,
      markingScheme: 'Проверить корректность решения',
    }
    let createPayload: CreateOpenTaskRequest | null = null

    await mockGetTasks(page, mockApi, [])
    await mockApi.route('/admin/openTasks', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.fallback()
        return
      }

      createPayload = route.request().postDataJSON() as CreateOpenTaskRequest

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

    await dialog.getByRole('textbox', { name: 'Название' }).fill(createdTask.title)
    await dialog.getByRole('textbox', { name: 'Условие задачи' }).fill(createdTask.conditionText)
    await dialog.locator('input[type="number"]').fill(createdTask.maxScore.toString())
    await dialog.getByRole('textbox', { name: 'Схема оценки' }).fill(createdTask.markingScheme)
    await dialog.getByRole('button', { name: 'Сохранить как черновик' }).click()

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
    let updatePayload: CreateOpenTaskRequest | null = null

    await mockGetTasks(page, mockApi, [draftDetailedTask])
    await mockGetDraftTask(page, mockApi)
    await mockGetTaskFiles(page, mockApi, [])
    await mockApi.route(`/admin/openTasks/${draftDetailedTask.id.toString()}`, async (route) => {
      if (route.request().method() !== 'PUT') {
        await route.fallback()
        return
      }

      updatePayload = route.request().postDataJSON() as CreateOpenTaskRequest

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

    await dialog.getByRole('textbox', { name: 'Название' }).fill(updatedTask.title)
    await dialog.getByRole('textbox', { name: 'Условие задачи' }).fill(updatedTask.conditionText)
    await dialog.locator('input[type="number"]').fill(updatedTask.maxScore.toString())
    await dialog.getByRole('textbox', { name: 'Схема оценки' }).fill(updatedTask.markingScheme)
    await dialog.getByRole('button', { name: 'Сохранить изменения' }).click()

    await expect(dialog).toBeHidden()
    expect(updatePayload).toEqual({
      title: updatedTask.title,
      conditionText: updatedTask.conditionText,
      withCoding: updatedTask.withCoding,
      maxScore: updatedTask.maxScore,
      markingScheme: updatedTask.markingScheme,
    })
  })
})
