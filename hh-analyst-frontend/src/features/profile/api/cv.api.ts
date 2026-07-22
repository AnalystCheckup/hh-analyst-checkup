import type { CvFile } from '../types'

import { apiRequest } from '@/shared/api'
import type { FileId } from '@/shared/types/ids'

export async function getCvList(): Promise<CvFile[]> {
  return apiRequest<CvFile[]>({
    method: 'GET',
    url: '/profile/cv',
  })
}

export async function uploadCv(file: File): Promise<CvFile> {
  const formData = new FormData()
  formData.append('file', file)

  return apiRequest<CvFile, FormData>({
    method: 'POST',
    url: '/profile/cv',
    data: formData,
  })
}

export async function deleteCv(fileId: FileId): Promise<void> {
  await apiRequest<unknown>({
    method: 'DELETE',
    url: `/profile/cv/${fileId.toString()}`,
  })
}
