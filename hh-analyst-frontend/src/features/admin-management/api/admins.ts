import type { AdminUser } from '../types'

import { apiRequest } from '@/shared/api'
import type { UserId } from '@/shared/types/ids'

export async function getAllAdmins(): Promise<AdminUser[]> {
  return apiRequest<AdminUser[]>({
    method: 'GET',
    url: '/admin/users',
  })
}

export async function disableAdmin(id: UserId): Promise<AdminUser> {
  return apiRequest<AdminUser>({
    method: 'PATCH',
    url: `/admin/users/${id.toString()}/disable`,
  })
}
