import { expect, test } from '../fixtures'

import type { SessionUser } from '@/entities/session'
import { adminsFixture } from '@/features/admin-management/testing/fixtures'

const superAdminProfileFixture: SessionUser = {
  firstName: 'Главный',
  lastName: 'Админ',
  middleName: null,
  role: 'SUPER_ADMIN',
  status: 'COMPLETED',
  birthDate: null,
  age: null,
  universityId: null,
  universityName: null,
  tokenExpiresAt: '2030-01-01T00:00:00.000Z',
}

const adminProfileFixture: SessionUser = {
  ...superAdminProfileFixture,
  firstName: 'Петр',
  lastName: 'Петров',
  role: 'ADMIN',
}

test.describe('Admin Management', () => {
  test.beforeEach(async ({ mockApi }) => {
    await mockApi.get('/api/profile', { body: superAdminProfileFixture })
    await mockApi.get('/admin/users', { body: adminsFixture })
  })

  test('показывает управление админами супер-администратору', async ({ page }) => {
    await page.goto('/admin-panel/tasks')

    await expect(page.getByRole('button', { name: 'Управление админами' })).toBeVisible()
  })

  test('скрывает управление админами от обычного администратора', async ({ page, mockApi }) => {
    await mockApi.get('/api/profile', { body: adminProfileFixture })

    await page.goto('/admin-panel/tasks')

    await expect(page.getByRole('button', { name: 'Управление админами' })).toHaveCount(0)
  })

  test('запрещает обычному администратору прямой вход в управление админами', async ({
    page,
    mockApi,
  }) => {
    await mockApi.get('/api/profile', { body: adminProfileFixture })

    await page.goto('/admin-panel/admins')

    await expect(page).toHaveURL(/\/403$/)
    await expect(page.getByRole('heading', { name: 'Доступ запрещён' })).toBeVisible()
    await expect(page.getByText('У вас нет прав для просмотра этой страницы')).toBeVisible()
  })

  test('показывает карточки администраторов', async ({ page }) => {
    await page.goto('/admin-panel/admins')

    await expect(page.getByText('Админ Главный')).toBeVisible()
    await expect(page.getByText('super-admin@example.com', { exact: true })).toBeVisible()
    await expect(page.getByText('Супер-администратор')).toBeVisible()
    await expect(page.getByText('Петров Петр')).toBeVisible()
    await expect(page.getByText('admin@example.com', { exact: true })).toBeVisible()
    await expect(page.getByText('Имя не заполнено')).toBeVisible()
    await expect(page.getByText('Приглашен')).toBeVisible()
  })

  test('не показывает отключение для супер-администратора', async ({ page }) => {
    await page.goto('/admin-panel/admins')

    const superAdminCard = page.locator('.admin-management-item').filter({
      has: page.getByText('super-admin@example.com', { exact: true }),
    })

    await expect(
      superAdminCard.getByRole('button', { name: /Отключить администратора/ }),
    ).toHaveCount(0)
  })

  test('подтверждает отключение администратора', async ({ page, mockApi }) => {
    let disabledAdminId: string | null = null

    await mockApi.route(/\/admin\/users\/\d+\/disable$/, async (route) => {
      if (route.request().method() !== 'PATCH') {
        await route.fallback()
        return
      }

      const url = new URL(route.request().url())
      disabledAdminId = /\/admin\/users\/(\d+)\/disable$/.exec(url.pathname)?.[1] ?? null

      await route.fulfill({
        contentType: 'application/json',
        json: {
          ...adminsFixture[1],
          status: 'DISABLED',
        },
        status: 200,
      })
    })

    await page.goto('/admin-panel/admins')

    const adminCard = page.locator('.admin-management-item').filter({
      has: page.getByText('admin@example.com', { exact: true }),
    })

    await adminCard.getByRole('button', { name: /Отключить администратора/ }).click()

    const dialog = page.getByRole('dialog', { name: 'Отключить пользователя?' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText('admin@example.com')).toBeVisible()

    await dialog.getByRole('button', { name: 'Отключить' }).click()

    await expect.poll(() => disabledAdminId).toBe('2')
    await expect(adminCard.getByText('Отключен')).toBeVisible()
    await expect(adminCard.getByRole('button', { name: /Отключить администратора/ })).toHaveCount(0)
  })
})
