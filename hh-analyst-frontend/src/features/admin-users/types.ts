import type { SortDirection } from '@/shared/types/filters'
import type { CandidateId, UserId } from '@/shared/types/ids'
import { type SelectionResult, selectionResultOptions } from '@/shared/types/selectionResult'

export type { SelectionResult }
export { selectionResultOptions }

export const manuallyAssignableSelectionResultOptions = [
  'PENDING',
  'PASS',
  'REJECT',
] as const satisfies readonly SelectionResult[]

export function canManuallyChangeSelectionResult(current: SelectionResult): boolean {
  return current !== 'NOT_SUBMITTED'
}

export type Candidate = {
  userId: CandidateId
  firstName: string | null
  lastName: string | null
  middleName: string | null
  email: string
  age: number | null
  university: string | null
  selectionResult: SelectionResult
  totalScore: number
}

export type ShortCandidate = Pick<Candidate, 'userId' | 'email'>

export type AdminUserResponse = {
  userId: UserId
  email: string
}

export type SendMagicLinksRequest = { emails: string[] }
export type CreateAdminRequest = {
  email: string
  firstName: string
  lastName: string
}

export type StatusFilterValue = CandidateStatusFilter | 'ALL'
export type SortOptionValue = `${CandidateSortField}:${SortDirection}`
export type SortFilterValue = SortOptionValue | 'NONE'

export type CandidateStatusFilter = SelectionResult
export type CandidateSortField = 'FULL_NAME' | 'TOTAL_SCORE' | 'UNIVERSITY'

export type GetCandidatesParams = {
  status?: CandidateStatusFilter | undefined
  sortBy?: CandidateSortField | undefined
  sortDirection?: SortDirection | undefined
}

export type CandidatesSearchParams = GetCandidatesParams & {
  page?: number | undefined
}
