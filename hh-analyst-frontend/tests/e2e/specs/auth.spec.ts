import { expect, test } from '../fixtures'

test('перенаправляет неавторизованного пользователя с админки', async ({ mockApi, page }) => {
  await mockApi.clearRoutes()
  await mockApi.get('/profile', { body: { error: 'Unauthorized' }, status: 401 })

  await page.goto('/admin-panel')

  await expect(page).toHaveURL(/\/admin-login\?returnTo=%2Fadmin-panel$/)
  await expect(page.getByRole('heading', { name: 'Вход для администраторов' })).toBeVisible()
})

test('авторизует администратора по паролю и возвращает в админку', async ({ mockApi, page }) => {
  let loginRequestBody: string | null = null

  await mockApi.clearRoutes()
  await mockApi.get('/profile', { body: { error: 'Unauthorized' }, status: 401 })
  await mockApi.route('/auth/admin/login', async (route) => {
    if (route.request().method() !== 'POST') {
      await route.fallback()
      return
    }

    loginRequestBody = route.request().postData()
    await route.fulfill({ status: 204 })
  })

  await page.goto('/admin-login?returnTo=%2Fadmin-panel%2Fusers%3Fstatus%3DPASS')
  await page.getByLabel('Почта').fill('admin@test.ru')
  await page.getByLabel('Пароль').fill('Password1')

  await mockApi.get('/profile', {
    body: {
      firstName: 'Админ',
      lastName: 'Первый',
      middleName: null,
      role: 'ADMIN',
      status: 'COMPLETED',
      birthDate: null,
      age: null,
      university: null,
      tokenExpiresAt: '2030-01-01T00:00:00.000Z',
    },
  })

  await page.getByRole('button', { name: 'Войти' }).click()

  await expect.poll(() => loginRequestBody).toBe('email=admin%40test.ru&password=Password1')
  await expect(page).toHaveURL(/\/admin-panel\/users\?status=PASS$/)
})
