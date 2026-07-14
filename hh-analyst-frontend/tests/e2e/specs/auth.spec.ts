import { expect, test } from '../fixtures'

test('перенаправляет неавторизованного пользователя с админки', async ({ mockApi, page }) => {
  await mockApi.clearRoutes()
  await mockApi.get('/profile', { body: { error: 'Unauthorized' }, status: 401 })

  await page.goto('/admin-panel')

  await expect(page).toHaveURL(/\/401$/)
  await expect(page.getByText('Вы перешли не по авторизационной ссылке')).toBeVisible()
})
