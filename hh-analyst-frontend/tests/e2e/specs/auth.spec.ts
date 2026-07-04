import { expect, test } from '@playwright/test'

test('перенаправляет неавторизованного пользователя с админки', async ({ page }) => {
  await page.goto('/admin-panel')

  await expect(page).toHaveURL(/\/401$/)
  await expect(page.getByText('Вы перешли не по авторизационной ссылке')).toBeVisible()
})
