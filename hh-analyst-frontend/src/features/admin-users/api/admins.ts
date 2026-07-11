import type {
  CreateAdminRequest,
  SelectionResult,
  SendMagicLinksRequest,
  ShortCandidate,
} from '../types'

import { apiRequest } from '@/shared/api'

export async function sendMagicLinks(data: SendMagicLinksRequest): Promise<ShortCandidate[]> {
  const response: ShortCandidate[] = await apiRequest<ShortCandidate[]>({
    method: 'POST',
    url: '/magicLinks/send',
    data,
  })
  return response
}

export async function sendMagicLinksViaFile(file: File): Promise<ShortCandidate[]> {
  const data = new FormData()
  data.append('file', file)

  const response: ShortCandidate[] = await apiRequest<ShortCandidate[]>({
    method: 'POST',
    url: '/magicLinks/sendFile',
    data,
  })

  return response
}

export async function createAdmin(data: CreateAdminRequest): Promise<void> {
  await apiRequest({
    method: 'POST',
    url: '/users/admins',
    data,
  })
}

export async function setSelectionResult(
  userId: number,
  selectionResult: SelectionResult,
): Promise<void> {
  await apiRequest({
    method: 'PATCH',
    url: `/admin/candidates/${userId.toString()}/selectionResult`,
    data: { selectionResult },
  })
}
