import { expect, type Page, type Route, test as base } from '@playwright/test'

type MockBody = boolean | number | string | null | Record<string, unknown> | unknown[]

type MockResponseOptions = {
  body?: MockBody
  headers?: Record<string, string>
  status?: number
}

type ApiMock = {
  delete: (path: string, response?: MockResponseOptions) => Promise<void>
  get: (path: string, response?: MockResponseOptions) => Promise<void>
  patch: (path: string, response?: MockResponseOptions) => Promise<void>
  post: (path: string, response?: MockResponseOptions) => Promise<void>
  put: (path: string, response?: MockResponseOptions) => Promise<void>
}

const createApiMock = (page: Page): ApiMock => {
  const mockMethod = async (method: string, path: string, response: MockResponseOptions = {}) => {
    await page.route(`**${path}`, async (route: Route) => {
      if (route.request().method() !== method) {
        await route.fallback()
        return
      }

      await route.fulfill({
        contentType: 'application/json',
        json: response.body ?? {},
        status: response.status ?? 200,
        ...(response.headers ? { headers: response.headers } : {}),
      })
    })
  }

  return {
    delete: (path, response) => mockMethod('DELETE', path, response),
    get: (path, response) => mockMethod('GET', path, response),
    patch: (path, response) => mockMethod('PATCH', path, response),
    post: (path, response) => mockMethod('POST', path, response),
    put: (path, response) => mockMethod('PUT', path, response),
  }
}

export const test = base.extend<{ mockApi: ApiMock }>({
  mockApi: async ({ page }, use) => {
    await use(createApiMock(page))
  },
})

export { expect }
