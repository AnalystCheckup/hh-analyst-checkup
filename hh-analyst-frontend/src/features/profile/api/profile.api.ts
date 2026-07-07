import type { UpdateProfileRequest } from '../types'

import type { SessionUser } from '@/entities/session'
import { apiRequest } from '@/shared/api'

export async function updateProfile(data: UpdateProfileRequest): Promise<void> {
  await apiRequest<unknown, UpdateProfileRequest>({
    method: 'PATCH',
    url: '/profile/update',
    data,
  })
}

export async function getCurrentUser(): Promise<SessionUser> {
  return apiRequest<SessionUser>({
    method: 'GET',
    url: '/profile',
  })
}
