import { http, HttpResponse } from 'msw'

import { registerErrorFixture } from './fixtures'

const COMPLETE_PROFILE_URL = '*/api/profile/complete'

export const completeRegisterSuccessHandler = http.post(COMPLETE_PROFILE_URL, () => {
  return new HttpResponse(null, { status: 200 })
})

export const completeRegisterErrorHandler = http.post(COMPLETE_PROFILE_URL, () => {
  return HttpResponse.json(registerErrorFixture, { status: 400 })
})
