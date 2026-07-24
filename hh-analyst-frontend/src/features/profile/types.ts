import type { StoredFile } from '@/shared/types/file'

export type CvFile = StoredFile

export type UpdateProfileRequest = {
  firstName: string
  lastName: string
  middleName?: string | null
  password?: string
  birthDate?: string | null
  university?: string | null
}
