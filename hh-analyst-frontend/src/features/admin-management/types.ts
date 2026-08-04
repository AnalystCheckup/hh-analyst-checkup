import type { UserRole } from '@/entities/session'
import type { UserId } from '@/shared/types/ids'

export type AdminUserStatus = 'COMPLETED' | 'DISABLED' | 'INVITED'

export type AdminUser = {
  userId: UserId
  email: string
  firstName: string | null
  lastName: string | null
  role: Extract<UserRole, 'ADMIN' | 'SUPER_ADMIN'>
  status: AdminUserStatus
}
