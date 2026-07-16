import { type SelectionResult, selectionResultOptions } from '@/shared/types/selectionResult'

export type { SelectionResult }
export { selectionResultOptions }

export type Candidate = {
  userId: number
  firstName: string | null
  lastName: string | null
  email: string
  selectionResult: SelectionResult
  totalScore: number
}

export type ShortCandidate = Pick<Candidate, 'userId' | 'email'>

export type AdminCandidate = {
  id: number
}

export type SendMagicLinksRequest = { emails: string[] }
export type CreateAdminRequest = SendMagicLinksRequest

export type StatusFilterValue = CandidateStatusFilter | 'ALL'
export type SortOptionValue = `${CandidateSortField}:${SortDirection}`
export type SortFilterValue = SortOptionValue | 'NONE'

export type CandidateStatusFilter = SelectionResult
export type CandidateSortField = 'FULL_NAME' | 'TOTAL_SCORE'
export type SortDirection = 'ASC' | 'DESC'

export type GetCandidatesParams = {
  status?: CandidateStatusFilter | undefined
  sortBy?: CandidateSortField | undefined
  sortDirection?: SortDirection | undefined
}
