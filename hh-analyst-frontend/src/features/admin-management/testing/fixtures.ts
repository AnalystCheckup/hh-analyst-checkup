import type { AdminUser } from '../types'

import { toId } from '@/shared/types/ids'

export const superAdminUserIdFixture = toId(1, 'User')
export const adminUserIdFixture = toId(2, 'User')
export const invitedAdminUserIdFixture = toId(3, 'User')
export const disabledAdminUserIdFixture = toId(4, 'User')

export const superAdminFixture: AdminUser = {
  userId: superAdminUserIdFixture,
  email: 'super-admin@example.com',
  firstName: 'Главный',
  lastName: 'Админ',
  role: 'SUPER_ADMIN',
  status: 'COMPLETED',
}

export const adminFixture: AdminUser = {
  userId: adminUserIdFixture,
  email: 'admin@example.com',
  firstName: 'Петр',
  lastName: 'Петров',
  role: 'ADMIN',
  status: 'COMPLETED',
}

export const invitedAdminFixture: AdminUser = {
  userId: invitedAdminUserIdFixture,
  email: 'invited-admin@example.com',
  firstName: null,
  lastName: null,
  role: 'ADMIN',
  status: 'INVITED',
}

export const disabledAdminFixture: AdminUser = {
  userId: disabledAdminUserIdFixture,
  email: 'disabled-admin@example.com',
  firstName: 'Олег',
  lastName: 'Отключенный',
  role: 'ADMIN',
  status: 'DISABLED',
}

export const adminsFixture: [AdminUser, AdminUser, AdminUser] = [
  superAdminFixture,
  adminFixture,
  invitedAdminFixture,
]

export const disabledAdminResponseFixture: AdminUser = {
  ...adminFixture,
  status: 'DISABLED',
}
