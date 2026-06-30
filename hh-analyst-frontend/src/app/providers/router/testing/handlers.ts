import { http, HttpResponse } from 'msw'

const PROFILE_URL = '*/api/profile'

export const getProfileUnauthorizedHandler = http.get(PROFILE_URL, () =>
  HttpResponse.json(
    {
      status: 401,
      error: 'Unauthorized',
      message: 'Authentication required',
      path: '/api/profile',
      fieldErrors: null,
    },
    { status: 401 },
  ),
)
