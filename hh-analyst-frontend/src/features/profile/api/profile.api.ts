import type { UpdateProfileRequest } from '../types'

import { apiRequest } from '@/shared/api'

export async function updateProfile(data: UpdateProfileRequest): Promise<void> {
  await apiRequest<unknown, UpdateProfileRequest>({
    method: 'PATCH',
    url: '/profile/update',
    data,
  })
}
