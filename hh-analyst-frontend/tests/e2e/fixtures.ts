import { expect, type Page, type Route, test as base } from '@playwright/test'

import type { SessionUser } from '@/entities/session'

type MockBody = boolean | number | string | null | Record<string, unknown> | unknown[]

type MockResponseOptions = {
  body?: MockBody
  headers?: Record<string, string>
  status?: number
}

type RoutePath = RegExp | string

export type ApiMock = {
  delete: (path: string, response?: MockResponseOptions) => Promise<void>
  get: (path: string, response?: MockResponseOptions) => Promise<void>
  patch: (path: string, response?: MockResponseOptions) => Promise<void>
  post: (path: string, response?: MockResponseOptions) => Promise<void>
  put: (path: string, response?: MockResponseOptions) => Promise<void>
  route: (path: RoutePath, handler: (route: Route) => Promise<void>) => Promise<void>
  clearRoutes: () => Promise<void>
}

export const e2eAdminUser: SessionUser = {
  firstName: 'E2E',
  lastName: 'Admin',
  role: 'ADMIN',
  status: 'COMPLETED',
  tokenExpiresAt: '2030-01-01T00:00:00.000Z',
}

const createApiMock = (page: Page): ApiMock => {
  const routes: Array<{ path: RoutePath }> = []

  const mockMethod = async (method: string, path: string, response: MockResponseOptions = {}) => {
    const routePath = `**${path}`
    const routeHandler = async (route: Route) => {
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
    }

    await page.route(routePath, routeHandler)
    routes.push({ path: routePath })
  }

  return {
    delete: (path, response) => mockMethod('DELETE', path, response),
    get: (path, response) => mockMethod('GET', path, response),
    patch: (path, response) => mockMethod('PATCH', path, response),
    post: (path, response) => mockMethod('POST', path, response),
    put: (path, response) => mockMethod('PUT', path, response),
    route: async (path, handler) => {
      const routePath = typeof path === 'string' ? `**${path}` : path
      await page.route(routePath, handler)
      routes.push({ path: routePath })
    },
    clearRoutes: async () => {
      for (const { path } of routes) {
        await page.unroute(path)
      }
      routes.length = 0
    },
  }
}

export const testWithMocks = base.extend<{ mockApi: ApiMock }>({
  mockApi: async ({ page }, use) => {
    const mock = createApiMock(page)
    await mock.get('/profile', { body: e2eAdminUser })
    await use(mock)
    await mock.clearRoutes()
  },
})

export { expect, testWithMocks as test }
