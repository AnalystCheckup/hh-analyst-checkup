import type { SessionUser } from '@/entities/session'
import type { UpdateProfileRequest } from '@/features/profile/types'
import type { ApiErrorResponse } from '@/shared/api'

export const adminProfileUserFixture: SessionUser = {
  firstName: 'Вася',
  lastName: 'Пупкин',
  middleName: null,
  role: 'ADMIN',
  status: 'COMPLETED',
  birthDate: null,
  age: null,
  universityId: null,
  universityName: null,
  tokenExpiresAt: '2030-01-01T00:00:00.000Z',
}

export const updatedAdminProfileUserFixture: SessionUser = {
  ...adminProfileUserFixture,
  firstName: 'Василий',
  lastName: 'Петров',
}

export const updateAdminProfileRequestFixture: UpdateProfileRequest = {
  firstName: updatedAdminProfileUserFixture.firstName ?? '',
  lastName: updatedAdminProfileUserFixture.lastName ?? '',
  password: 'Password1',
}

export const updateAdminProfileErrorFixture: ApiErrorResponse = {
  status: 500,
  error: 'Internal Server Error',
  message: 'Profile update failed',
  path: '/api/profile/update',
  fieldErrors: null,
}
