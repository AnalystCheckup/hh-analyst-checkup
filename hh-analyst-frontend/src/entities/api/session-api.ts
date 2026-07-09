import type { SessionUser } from '../session/session-slice'

import { apiRequest } from '@/shared/api'

export async function fetchSessionUser(): Promise<SessionUser> {
  return apiRequest<SessionUser>({
    method: 'GET',
    url: '/profile',
  })
}
