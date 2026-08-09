import { http, HttpResponse } from 'msw'

import { cvFileFixture, cvFilesFixture, cvUploadErrorFixture } from './fixtures'

import type { SessionUser } from '@/entities/session'
import type { University, UpdateProfileRequest } from '@/features/profile/types'
import { toId } from '@/shared/types/ids'

const PROFILE_URL = '*/api/profile'
const UPDATE_PROFILE_URL = '*/api/profile/update'
const UNIVERSITIES_URL = '*/api/universities'
const CV_URL = '*/api/profile/cv'
const CV_ITEM_URL = '*/api/profile/cv/:id'

export const universitiesFixture: University[] = [
  { id: toId(1, 'University'), name: 'МГУ' },
  { id: toId(2, 'University'), name: 'СПбГУ' },
]

export const updateProfileSuccessHandler = http.patch(
  UPDATE_PROFILE_URL,
  () => new HttpResponse(null, { status: 200 }),
)

export const createUpdateProfileHandler = (onUpdate: (request: UpdateProfileRequest) => void) =>
  http.patch(UPDATE_PROFILE_URL, async ({ request }) => {
    onUpdate((await request.json()) as UpdateProfileRequest)
    return new HttpResponse(null, { status: 200 })
  })

export const getCvListHandler = http.get(CV_URL, () => HttpResponse.json(cvFilesFixture))

export const getCvListEmptyHandler = http.get(CV_URL, () => HttpResponse.json([]))

export const uploadCvSuccessHandler = http.post(CV_URL, () =>
  HttpResponse.json(cvFileFixture, { status: 201 }),
)

export const uploadCvErrorHandler = http.post(CV_URL, () =>
  HttpResponse.json(cvUploadErrorFixture, { status: 400 }),
)

export const deleteCvSuccessHandler = http.delete(
  CV_ITEM_URL,
  () => new HttpResponse(null, { status: 204 }),
)

export const getProfileHandler = (user: SessionUser) =>
  http.get(PROFILE_URL, () => HttpResponse.json(user))

export const getUniversitiesHandler = http.get(UNIVERSITIES_URL, () =>
  HttpResponse.json(universitiesFixture),
)
