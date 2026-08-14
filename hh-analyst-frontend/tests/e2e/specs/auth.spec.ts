import { expect, test } from '../fixtures'

import type { RegisterRequest } from '@/features/auth/register/types'

const invitedCandidate = {
  firstName: null,
  lastName: null,
  middleName: null,
  role: 'CANDIDATE',
  status: 'INVITED',
  birthDate: null,
  age: null,
  university: null,
  tokenExpiresAt: '2030-01-01T00:00:00.000Z',
} as const

const completedCandidate = {
  ...invitedCandidate,
  firstName: 'Джон',
  lastName: 'Сина',
  middleName: null,
  status: 'COMPLETED',
} as const

test('перенаправляет неавторизованного пользователя с админки', async ({ mockApi, page }) => {
  await mockApi.clearRoutes()
  await mockApi.get('/profile', {
    body: {
      status: 401,
      error: 'Unauthorized',
      message: 'Authentication required',
      path: '/api/profile',
      fieldErrors: null,
    },
    status: 401,
  })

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

test('регистрирует приглашенного кандидата после подтверждения ФИО', async ({ mockApi, page }) => {
  await mockApi.clearRoutes()

  let isRegistered = false
  let receivedRequest: RegisterRequest | null = null

  await mockApi.route('/api/profile', async (route) => {
    if (route.request().method() !== 'GET') {
      await route.fallback()
      return
    }

    await route.fulfill({
      contentType: 'application/json',
      json: isRegistered ? completedCandidate : invitedCandidate,
      status: 200,
    })
  })

  await mockApi.route('/api/profile/complete', async (route) => {
    if (route.request().method() !== 'POST') {
      await route.fallback()
      return
    }

    receivedRequest = (await route.request().postDataJSON()) as RegisterRequest
    isRegistered = true

    await route.fulfill({
      contentType: 'application/json',
      json: {},
      status: 200,
    })
  })

  await page.goto('/')

  await page.getByRole('textbox', { name: 'Фамилия' }).fill('Сина')
  await page.getByRole('textbox', { name: 'Имя' }).fill('Джон')
  await page.getByRole('checkbox', { name: 'Нет отчества' }).check()
  await page.getByRole('button', { name: 'Зарегистрироваться' }).click()

  const confirmDialog = page.getByRole('dialog')

  await expect(confirmDialog).toBeVisible()
  await expect(confirmDialog.getByText('Сина Джон')).toBeVisible()
  await expect(
    confirmDialog.getByText('После регистрации изменить ФИО будет нельзя.'),
  ).toBeVisible()
  expect(receivedRequest).toBeNull()

  await confirmDialog.getByRole('button', { name: 'Отмена' }).click()

  await expect(confirmDialog).toBeHidden()
  expect(receivedRequest).toBeNull()

  await page.getByRole('button', { name: 'Зарегистрироваться' }).click()
  await confirmDialog.getByRole('button', { name: 'Подтвердить' }).click()

  await expect(page).toHaveURL(/\/profile$/)
  await expect(page.getByText('Сина Джон')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Редактировать' })).toBeVisible()
  expect(receivedRequest).toEqual({
    firstName: 'Джон',
    lastName: 'Сина',
    middleName: null,
  })
})
