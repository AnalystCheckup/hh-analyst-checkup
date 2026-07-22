import type {
  CandidateSortField,
  CandidateStatusFilter,
  SortFilterValue,
  StatusFilterValue,
} from '../types'

import type { SortDirection } from '@/shared/types/filters'

export const statusOptions: Array<{ value: StatusFilterValue; label: string }> = [
  { value: 'ALL', label: 'Все' },
  { value: 'PENDING', label: 'На рассмотрении' },
  { value: 'PASS', label: 'Прошли' },
  { value: 'REJECT', label: 'Не прошли' },
]

export const sortOptions: Array<{ value: SortFilterValue; label: string }> = [
  { value: 'NONE', label: 'Отсутствует' },
  { value: 'FULL_NAME:ASC', label: 'по имени, А → Я' },
  { value: 'FULL_NAME:DESC', label: 'по имени, Я → А' },
  { value: 'TOTAL_SCORE:ASC', label: 'по баллам, сначала меньше' },
  { value: 'TOTAL_SCORE:DESC', label: 'по баллам, сначала больше' },
]

export const isStatus = (value: string | null): value is CandidateStatusFilter =>
  value === 'PENDING' || value === 'PASS' || value === 'REJECT'

export const isSortBy = (value: string | null): value is CandidateSortField =>
  value === 'FULL_NAME' || value === 'TOTAL_SCORE'

export const isSortDirection = (value: string | null): value is SortDirection =>
  value === 'ASC' || value === 'DESC'
