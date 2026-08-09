import type { University, UpdateProfileRequest } from '../types'

import { apiRequest } from '@/shared/api'

export async function updateProfile(data: UpdateProfileRequest): Promise<void> {
  await apiRequest<unknown, UpdateProfileRequest>({
    method: 'PATCH',
    url: '/profile/update',
    data,
  })
}

export async function getUniversities(): Promise<University[]> {
  return apiRequest<University[]>({
    method: 'GET',
    url: '/universities',
  })
}
