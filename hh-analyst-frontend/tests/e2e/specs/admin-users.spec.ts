import { expect, test } from '../fixtures'
import {
  getCandidateCard,
  mockGetCandidates,
  runAndWaitForCandidatesRequest,
  waitForAdminUsersPageLoaded,
} from '../helpers/admin-users'

import {
  candidateFixture,
  candidatesFixture,
  createdAdminFixture,
} from '@/features/admin-users/testing/fixtures'
import type { CreateAdminRequest, SendMagicLinksRequest } from '@/features/admin-users/types'

test.describe('Admin Users', () => {
  test('показывает список кандидатов', async ({ page, mockApi }) => {
    await mockGetCandidates(page, mockApi)

    await page.goto('/admin-panel/users')
    await waitForAdminUsersPageLoaded(page)

    const [firstCandidate, secondCandidate] = candidatesFixture

    await expect(page.getByText(firstCandidate.email)).toBeVisible()
    await expect(page.getByText(secondCandidate.email)).toBeVisible()
    await expect(page.getByText('Прошел')).toBeVisible()
    await expect(page.getByText('На рассмотрении')).toBeVisible()
  })

  test('показывает пустое состояние', async ({ page, mockApi }) => {
    await mockGetCandidates(page, mockApi, [])

    await page.goto('/admin-panel/users')
    await waitForAdminUsersPageLoaded(page)

    await expect(page.getByText('Кандидаты не найдены')).toBeVisible()
  })

  test('меняет query-параметр статуса через фильтр', async ({ page, mockApi }) => {
    await mockGetCandidates(page, mockApi, candidatesFixture)

    await page.goto('/admin-panel/users')
    await waitForAdminUsersPageLoaded(page)

    await page.getByRole('button', { name: /Статус/i }).click()
    const requestParams = await runAndWaitForCandidatesRequest(page, () =>
      page.getByRole('button', { name: 'Прошли', exact: true }).click(),
    )

    await expect(page).toHaveURL(/status=PASS/)
    expect(requestParams.getAll('status')).toEqual(['PASS'])
  })

  test('меняет query-параметры сортировки по фамилии', async ({ page, mockApi }) => {
    await mockGetCandidates(page, mockApi, candidatesFixture)

    await page.goto('/admin-panel/users')
    await waitForAdminUsersPageLoaded(page)

    await page.getByRole('button', { name: /Сортировка/i }).click()
    const requestParams = await runAndWaitForCandidatesRequest(page, () =>
      page.getByRole('button', { name: 'по фамилии, Я → А' }).click(),
    )

    await expect(page).toHaveURL(/sortBy=FULL_NAME/)
    await expect(page).toHaveURL(/sortDirection=DESC/)
    expect(requestParams.getAll('sortBy')).toEqual(['FULL_NAME'])
    expect(requestParams.getAll('sortDirection')).toEqual(['DESC'])
  })

  test('меняет query-параметры сортировки по баллам', async ({ page, mockApi }) => {
    await mockGetCandidates(page, mockApi, candidatesFixture)

    await page.goto('/admin-panel/users')
    await waitForAdminUsersPageLoaded(page)

    await page.getByRole('button', { name: /Сортировка/i }).click()
    const requestParams = await runAndWaitForCandidatesRequest(page, () =>
      page.getByRole('button', { name: /по баллам\s*,\s*по убыванию/ }).click(),
    )

    await expect(page).toHaveURL(/sortBy=TOTAL_SCORE/)
    await expect(page).toHaveURL(/sortDirection=DESC/)
    expect(requestParams.getAll('sortBy')).toEqual(['TOTAL_SCORE'])
    expect(requestParams.getAll('sortDirection')).toEqual(['DESC'])
  })

  test('выключает сортировку', async ({ page, mockApi }) => {
    await mockGetCandidates(page, mockApi, candidatesFixture)

    await page.goto('/admin-panel/users?sortBy=TOTAL_SCORE&sortDirection=DESC')
    await waitForAdminUsersPageLoaded(page)

    await page.getByRole('button', { name: /Сортировка/i }).click()
    const requestParams = await runAndWaitForCandidatesRequest(page, () =>
      page.getByRole('button', { name: 'Отсутствует' }).click(),
    )

    await expect(page).not.toHaveURL(/sortBy=/)
    await expect(page).not.toHaveURL(/sortDirection=/)
    expect(requestParams.has('sortBy')).toBe(false)
    expect(requestParams.has('sortDirection')).toBe(false)
  })

  test('сохраняет фильтры при открытии и закрытии создания кандидата', async ({
    page,
    mockApi,
  }) => {
    await mockGetCandidates(page, mockApi, candidatesFixture)

    await page.goto('/admin-panel/users?status=PENDING&sortBy=TOTAL_SCORE&sortDirection=DESC')
    await waitForAdminUsersPageLoaded(page)

    await page.getByRole('button', { name: 'Отправить приглашения' }).click()

    await expect(page).toHaveURL(/modal=create-candidate/)
    await expect(page).toHaveURL(/status=PENDING/)
    await expect(page).toHaveURL(/sortBy=TOTAL_SCORE/)
    await expect(page).toHaveURL(/sortDirection=DESC/)

    await page
      .getByRole('dialog', { name: 'Отправить приглашения' })
      .getByRole('button', { name: 'Отмена' })
      .click()

    await expect(page).not.toHaveURL(/modal=/)
    await expect(page).toHaveURL(/status=PENDING/)
    await expect(page).toHaveURL(/sortBy=TOTAL_SCORE/)
    await expect(page).toHaveURL(/sortDirection=DESC/)
  })

  test('сохраняет фильтры при открытии и закрытии создания администратора', async ({
    page,
    mockApi,
  }) => {
    await mockGetCandidates(page, mockApi, candidatesFixture)

    await page.goto('/admin-panel/users?status=PASS&sortBy=FULL_NAME&sortDirection=ASC')
    await waitForAdminUsersPageLoaded(page)

    await page.getByRole('button', { name: 'Создать админа' }).click()

    await expect(page).toHaveURL(/modal=create-admin/)
    await expect(page).toHaveURL(/status=PASS/)
    await expect(page).toHaveURL(/sortBy=FULL_NAME/)
    await expect(page).toHaveURL(/sortDirection=ASC/)

    await page.getByRole('button', { name: 'close-create-admin' }).click()

    await expect(page).not.toHaveURL(/modal=/)
    await expect(page).toHaveURL(/status=PASS/)
    await expect(page).toHaveURL(/sortBy=FULL_NAME/)
    await expect(page).toHaveURL(/sortDirection=ASC/)
  })

  test('создает абитуриента через список email', async ({ page, mockApi }) => {
    let sendPayload: SendMagicLinksRequest | null = null

    await mockGetCandidates(page, mockApi, [])
    await mockApi.route('/magicLinks/send', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.fallback()
        return
      }

      sendPayload = route.request().postDataJSON() as SendMagicLinksRequest

      await route.fulfill({
        contentType: 'application/json',
        json: [
          {
            email: 'candidate@example.com',
            userId: 3,
          },
        ],
        status: 200,
      })
    })

    await page.goto('/admin-panel/users')
    await waitForAdminUsersPageLoaded(page)

    await page.getByRole('button', { name: 'Отправить приглашения' }).click()

    const dialog = page.getByRole('dialog', { name: 'Отправить приглашения' })

    await dialog.getByRole('textbox', { name: 'Почта абитуриента' }).fill('candidate@example.com')
    await dialog.getByRole('button', { name: 'Добавить' }).click()
    await dialog.getByRole('button', { name: 'Отправить' }).click()

    await expect
      .poll(() => sendPayload)
      .toEqual({
        emails: ['candidate@example.com'],
      })
    await expect(page.getByText('candidate@example.com')).toBeVisible()
    await expect(page.getByText('На рассмотрении')).toBeVisible()
  })

  test('меняет статус кандидата', async ({ page, mockApi }) => {
    let selectionResultPayload: { selectionResult: string } | null = null

    await mockGetCandidates(page, mockApi, candidatesFixture)

    await mockApi.route('/admin/candidates/*/selectionResult', async (route) => {
      if (route.request().method() !== 'PATCH') {
        await route.fallback()
        return
      }

      selectionResultPayload = route.request().postDataJSON() as { selectionResult: string }

      await route.fulfill({
        contentType: 'application/json',
        json: null,
        status: 200,
      })
    })

    await page.goto('/admin-panel/users')
    await waitForAdminUsersPageLoaded(page)

    const pendingCandidate = candidatesFixture[1]

    expect(pendingCandidate.selectionResult).toBe('PENDING')

    const candidateCard = getCandidateCard(page, pendingCandidate.email)
    await candidateCard.getByRole('button', { name: 'На рассмотрении', exact: true }).click()
    await page.getByRole('menu').getByRole('button', { name: 'Прошел', exact: true }).click()

    await expect
      .poll(() => selectionResultPayload)
      .toEqual({
        selectionResult: 'PASS',
      })
    await expect(candidateCard.getByRole('button', { name: 'Прошел', exact: true })).toBeVisible()
  })

  test('создает администратора', async ({ page, mockApi }) => {
    let createAdminPayload: CreateAdminRequest | null = null

    await mockGetCandidates(page, mockApi, candidatesFixture)

    await mockApi.route('/admin/users', async (route) => {
      if (route.request().method() !== 'POST') {
        await route.fallback()
        return
      }

      createAdminPayload = route.request().postDataJSON() as CreateAdminRequest

      await route.fulfill({
        contentType: 'application/json',
        json: createdAdminFixture,
        status: 201,
      })
    })

    await page.goto('/admin-panel/users')
    await waitForAdminUsersPageLoaded(page)

    await page.getByRole('button', { name: 'Создать админа' }).click()

    const dialog = page.getByRole('dialog', { name: 'Создать администратора' })

    await dialog
      .getByRole('textbox', { name: 'Почта администратора' })
      .fill(createdAdminFixture.email)
    await dialog.getByRole('textbox', { name: 'Имя' }).fill('Анна')
    await dialog.getByRole('textbox', { name: 'Фамилия' }).fill('Смирнова')
    await dialog.getByRole('textbox', { name: 'Пароль' }).fill('password')
    await dialog.getByRole('button', { name: 'Добавить администратора' }).click()

    await expect
      .poll(() => createAdminPayload)
      .toEqual({
        email: createdAdminFixture.email,
        firstName: 'Анна',
        lastName: 'Смирнова',
        password: 'password',
      })
    await expect(dialog).toBeHidden()
    await expect(page.getByText(candidateFixture.email)).toBeVisible()
  })
})
