import { expect, test } from '../fixtures'
import { mockUpdateAdminProfile } from '../helpers/admin-profile'

import {
  adminProfileUserFixture,
  updateAdminProfileRequestFixture,
} from '@/features/admin-profile/testing/fixtures'
import type { UpdateProfileRequest } from '@/features/profile/types'

test.describe('Admin Profile', () => {
  test('открывает профиль с заполненными данными администратора', async ({ page }) => {
    await page.goto('/admin-panel/profile')

    await expect(page.getByText('Профиль администратора', { exact: true })).toBeVisible()
    await expect(page.getByRole('textbox', { name: 'Имя' })).toHaveValue(
      adminProfileUserFixture.firstName ?? '',
    )
    await expect(page.getByRole('textbox', { name: 'Фамилия' })).toHaveValue(
      adminProfileUserFixture.lastName ?? '',
    )
  })

  test('сохраняет имя, фамилию и новый пароль', async ({ page, mockApi }) => {
    let receivedRequest: UpdateProfileRequest | null = null
    await mockUpdateAdminProfile(mockApi, (request) => {
      receivedRequest = request
    })

    await page.goto('/admin-panel/profile')
    await page.getByRole('textbox', { name: 'Имя' }).fill('Василий')
    await page.getByRole('textbox', { name: 'Фамилия' }).fill('Петров')
    await page.getByLabel('Новый пароль').fill('Password1')
    await page.getByLabel('Повторите пароль').fill('Password1')
    await page.getByRole('button', { name: 'Сохранить изменения' }).click()

    await expect.poll(() => receivedRequest).toEqual(updateAdminProfileRequestFixture)
    await expect(page.getByText('Изменения сохранены')).toBeVisible()
  })

  test('не отправляет форму, если пароли не совпадают', async ({ page, mockApi }) => {
    let requestCount = 0
    await mockUpdateAdminProfile(mockApi, () => {
      requestCount += 1
    })

    await page.goto('/admin-panel/profile')
    await page.getByLabel('Новый пароль').fill('Password1')
    await page.getByLabel('Повторите пароль').fill('Password2')
    await page.getByRole('button', { name: 'Сохранить изменения' }).click()

    await expect(page.getByText('Пароли не совпадают')).toBeVisible()
    expect(requestCount).toBe(0)
  })
})
