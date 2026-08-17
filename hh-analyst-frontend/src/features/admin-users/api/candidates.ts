import type { Candidate, GetCandidatesParams } from '../types'

import { apiRequest } from '@/shared/api'

type CandidateResponse = Omit<Candidate, 'selectionResult'> & {
  selectionResult: Candidate['selectionResult'] | null
}

export async function getCandidates(params?: GetCandidatesParams): Promise<Candidate[]> {
  const candidates = await apiRequest<CandidateResponse[]>({
    method: 'GET',
    url: '/admin/dashboard/candidates',
    params,
  })

  return candidates.map((candidate) => ({
    ...candidate,
    selectionResult: candidate.selectionResult ?? 'NOT_SUBMITTED',
  }))
}
