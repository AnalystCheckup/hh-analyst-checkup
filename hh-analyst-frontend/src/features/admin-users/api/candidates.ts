import type { Candidate, GetCandidatesParams } from '../types'

import { apiRequest } from '@/shared/api'

type CandidateResponse = Omit<Candidate, 'selectionResult'> & {
  selectionResult: Candidate['selectionResult'] | null
}

export async function getCandidates(params?: GetCandidatesParams): Promise<Candidate[]> {
  const searchParams = new URLSearchParams()

  if (params?.status) {
    searchParams.set('status', params.status)
  }

  if (params?.sortBy) {
    searchParams.set('sortBy', params.sortBy)
  }

  if (params?.sortDirection) {
    searchParams.set('sortDirection', params.sortDirection)
  }

  const query = searchParams.toString()

  const candidates = await apiRequest<CandidateResponse[]>({
    method: 'GET',
    url: `/admin/dashboard/candidates${query ? `?${query}` : ''}`,
    params,
  })

  return candidates.map((candidate) => ({
    ...candidate,
    selectionResult: candidate.selectionResult ?? 'PENDING',
  }))
}
