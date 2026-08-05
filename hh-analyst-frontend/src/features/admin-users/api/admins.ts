import type {
  AdminUserResponse,
  CreateAdminRequest,
  SelectionResult,
  SendMagicLinksRequest,
  ShortCandidate,
} from '../types'

import { apiRequest } from '@/shared/api'
import type { CandidateId } from '@/shared/types/ids'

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

export async function createAdmin(data: CreateAdminRequest): Promise<AdminUserResponse> {
  return apiRequest<AdminUserResponse, CreateAdminRequest>({
    method: 'POST',
    url: '/admin/users',
    data,
  })
}

export async function setSelectionResult(
  userId: CandidateId,
  selectionResult: SelectionResult,
): Promise<void> {
  await apiRequest({
    method: 'PATCH',
    url: `/admin/candidates/${userId.toString()}/selectionResult`,
    data: { selectionResult },
  })
}

export async function disableCandidate(userId: CandidateId): Promise<void> {
  await apiRequest({
    method: 'PATCH',
    url: `/admin/candidates/${userId.toString()}/disable`,
  })
}
