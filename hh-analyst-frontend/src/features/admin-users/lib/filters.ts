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

export const sortOptions: Array<{
  value: SortFilterValue
  label: string
  accessibleLabel?: string
  directionIcon?: SortDirection
}> = [
  { value: 'NONE', label: 'Отсутствует' },
  { value: 'FULL_NAME:ASC', label: 'по фамилии, А → Я' },
  { value: 'FULL_NAME:DESC', label: 'по фамилии, Я → А' },
  {
    value: 'TOTAL_SCORE:ASC',
    label: 'по баллам',
    accessibleLabel: 'по баллам, по возрастанию',
    directionIcon: 'ASC',
  },
  {
    value: 'TOTAL_SCORE:DESC',
    label: 'по баллам',
    accessibleLabel: 'по баллам, по убыванию',
    directionIcon: 'DESC',
  },
  { value: 'UNIVERSITY:ASC', label: 'по вузу, А → Я' },
  { value: 'UNIVERSITY:DESC', label: 'по вузу, Я → А' },
]

export const isStatus = (value: string | null): value is CandidateStatusFilter =>
  value === 'PENDING' || value === 'PASS' || value === 'REJECT'

export const isSortBy = (value: string | null): value is CandidateSortField =>
  value === 'FULL_NAME' || value === 'TOTAL_SCORE' || value === 'UNIVERSITY'

export const isSortDirection = (value: string | null): value is SortDirection =>
  value === 'ASC' || value === 'DESC'

export const parseAgeParam = (value: string | null): number | undefined => {
  if (value === null || !/^\d+$/.test(value)) {
    return undefined
  }

  return Number(value)
}
