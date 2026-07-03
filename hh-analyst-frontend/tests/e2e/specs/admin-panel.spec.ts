import { expect, test } from '../fixtures'
import { mockGetTasks, waitForPageLoaded } from '../helpers/admin-panel'

import { tasksFixture } from '@/features/admin-panel/testing/fixtures'

test.describe('Admin Panel', () => {
  test('показывает список задач', async ({ page, mockApi }) => {
    await mockGetTasks(page, mockApi)

    await page.goto('/admin-panel')
    await waitForPageLoaded(page)

    await expect(page.getByText('SQL-анализ')).toBeVisible()
    await expect(page.getByText('JavaScript')).toBeVisible()
    await expect(page.getByText('Открытая')).toBeVisible()
    await expect(page.getByText('Опубликована')).toBeVisible()
  })

  test('показывает пустое состояние', async ({ page, mockApi }) => {
    await mockGetTasks(page, mockApi, [])

    await page.goto('/admin-panel')
    await waitForPageLoaded(page)

    await expect(page.getByText('Задач пока нет')).toBeVisible()
  })

  test('открывает и закрывает фильтры', async ({ page, mockApi }) => {
    await mockGetTasks(page, mockApi, tasksFixture)

    await page.goto('/admin-panel')
    await waitForPageLoaded(page)

    await page.getByRole('button', { name: 'Фильтры' }).click()

    const filtersDialog = page.getByRole('dialog', { name: 'Фильтры' })

    await expect(filtersDialog.getByText('Тип')).toBeVisible()
    await expect(filtersDialog.getByText('Статус')).toBeVisible()
    await expect(filtersDialog.getByText('Балл')).toBeVisible()

    await page.getByRole('button', { name: 'Показать задачи' }).click()

    await expect(filtersDialog).toBeHidden()
  })

  test('позволяет ввести поисковый запрос', async ({ page, mockApi }) => {
    await mockGetTasks(page, mockApi, tasksFixture)

    await page.goto('/admin-panel')
    await waitForPageLoaded(page)

    const searchInput = page.locator('input').first()

    await searchInput.fill('SQL')

    await expect(searchInput).toHaveValue('SQL')
  })
})
