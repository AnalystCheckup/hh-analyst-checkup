import type { StoredFile } from '@/shared/types/file'
import type { UniversityId } from '@/shared/types/ids'

export type CvFile = StoredFile

export type UpdateProfileRequest = {
  firstName: string
  lastName: string
  middleName?: string | null
  password?: string
  birthDate?: string | null
  universityId?: UniversityId | null
}

export type University = {
  id: UniversityId
  name: string
}

export type UniversityOption = {
  value: string
  text: string
}
