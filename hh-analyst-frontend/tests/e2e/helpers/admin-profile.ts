import type { Route } from '@playwright/test'

import type { ApiMock } from '../fixtures'

import type { UpdateProfileRequest } from '@/features/profile/types'

export async function mockUpdateAdminProfile(
  mockApi: ApiMock,
  onUpdate: (request: UpdateProfileRequest) => void,
) {
  await mockApi.route('/profile/update', async (route: Route) => {
    if (route.request().method() !== 'PATCH') {
      await route.fallback()
      return
    }

    onUpdate(route.request().postDataJSON() as UpdateProfileRequest)
    await route.fulfill({ status: 200 })
  })
}
