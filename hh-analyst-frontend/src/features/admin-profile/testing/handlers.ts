import { http, HttpResponse } from 'msw'

import { adminProfileUserFixture, updateAdminProfileErrorFixture } from './fixtures'

import type { SessionUser } from '@/entities/session'
import type { UpdateProfileRequest } from '@/features/profile/types'

const PROFILE_URL = '*/api/profile'
const UPDATE_PROFILE_URL = '*/api/profile/update'

export const getAdminProfileHandler = (user: SessionUser = adminProfileUserFixture) =>
  http.get(PROFILE_URL, () => HttpResponse.json(user))

export const updateAdminProfileSuccessHandler = http.patch(
  UPDATE_PROFILE_URL,
  () => new HttpResponse(null, { status: 200 }),
)

export const createUpdateAdminProfileHandler = (
  onUpdate: (request: UpdateProfileRequest) => void,
) =>
  http.patch(UPDATE_PROFILE_URL, async ({ request }) => {
    onUpdate((await request.json()) as UpdateProfileRequest)
    return new HttpResponse(null, { status: 200 })
  })

export const updateAdminProfileErrorHandler = http.patch(UPDATE_PROFILE_URL, () =>
  HttpResponse.json(updateAdminProfileErrorFixture, { status: 500 }),
)

export const adminProfileHandlers = [updateAdminProfileSuccessHandler]
