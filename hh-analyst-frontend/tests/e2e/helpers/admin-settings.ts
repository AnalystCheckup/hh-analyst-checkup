import type { Page, Route } from '@playwright/test'

import type { ApiMock } from '../fixtures'

import { adminSettingsConfigurationFixture } from '@/features/admin-settings/testing/fixtures'
import type { Configuration, ConfigurationUpdate } from '@/features/admin-settings/types'

type AdminSettingsFlow = {
  getConfiguration: () => Configuration
  getUpdates: () => ConfigurationUpdate[]
  getStartRequestsCount: () => number
}

export async function mockAdminSettingsFlow(
  _page: Page,
  mockApi: ApiMock,
  initialConfiguration: Configuration = adminSettingsConfigurationFixture,
): Promise<AdminSettingsFlow> {
  let configuration = initialConfiguration
  const updates: ConfigurationUpdate[] = []
  let startRequestsCount = 0

  await mockApi.route('/settings', async (route: Route) => {
    const method = route.request().method()

    if (method === 'GET') {
      await route.fulfill({
        contentType: 'application/json',
        json: configuration,
        status: 200,
      })
      return
    }

    if (method === 'PATCH') {
      const update = route.request().postDataJSON() as ConfigurationUpdate

      updates.push(update)
      configuration = {
        status: configuration.status,
        ...update,
      }

      await route.fulfill({
        contentType: 'application/json',
        json: null,
        status: 200,
      })
      return
    }

    await route.fallback()
  })

  await mockApi.route('/settings/startSelection', async (route: Route) => {
    if (route.request().method() !== 'POST') {
      await route.fallback()
      return
    }

    startRequestsCount += 1
    configuration = {
      ...configuration,
      status: 'ACTIVE',
    }

    await route.fulfill({
      contentType: 'application/json',
      json: null,
      status: 200,
    })
  })

  return {
    getConfiguration: () => configuration,
    getUpdates: () => updates,
    getStartRequestsCount: () => startRequestsCount,
  }
}

export async function waitForAdminSettingsModal(page: Page) {
  const dialog = page.getByRole('dialog', { name: 'Настройки' })

  await dialog.getByRole('textbox', { name: 'Дедлайн' }).waitFor()

  return dialog
}
