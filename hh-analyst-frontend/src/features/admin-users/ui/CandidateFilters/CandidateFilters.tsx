import { Flex } from '@hh.ru/magritte-ui'

import { sortOptions, statusOptions } from '../../lib/filters'
import type {
  CandidateSortField,
  CandidateStatusFilter,
  SortFilterValue,
  SortOptionValue,
} from '../../types'

import { AgeRangeFilter } from './AgeRangeFilter'
import { FilterActionList } from './FilterActionList'

import './CandidateFilters.scss'

import type { SortDirection } from '@/shared/types/filters'

const DEFAULT_MIN_AGE = 0
const DEFAULT_MAX_AGE = 100

export type CandidatesFiltersProps = {
  status: CandidateStatusFilter | undefined
  sortBy: CandidateSortField | undefined
  sortDirection: SortDirection
  ageFrom: number | undefined
  ageTo: number | undefined
  onStatusChange: (status: CandidateStatusFilter | undefined) => void
  onSortChange: (sortBy: CandidateSortField | undefined, sortDirection: SortDirection) => void
  onAgeChange: (ageFrom: number | undefined, ageTo: number | undefined) => void
}

export function CandidatesFilters({
  status,
  sortBy,
  sortDirection,
  ageFrom,
  ageTo,
  onStatusChange,
  onSortChange,
  onAgeChange,
}: CandidatesFiltersProps) {
  const sortValue: SortOptionValue | undefined = sortBy ? `${sortBy}:${sortDirection}` : undefined
  const maxAge = Math.max(DEFAULT_MAX_AGE, ageFrom ?? 0, ageTo ?? 0)
  const lowerAge = ageFrom ?? DEFAULT_MIN_AGE
  const upperAge = ageTo ?? maxAge
  const handleSortChange = (value: SortFilterValue) => {
    if (value === 'NONE') {
      onSortChange(undefined, 'ASC')
      return
    }

    const [nextSortBy, nextSortDirection] = value.split(':') as [CandidateSortField, SortDirection]
    onSortChange(nextSortBy, nextSortDirection)
  }
  const handleAgeChange = (nextAgeFrom: number, nextAgeTo: number) => {
    onAgeChange(
      nextAgeFrom === DEFAULT_MIN_AGE ? undefined : nextAgeFrom,
      nextAgeTo === maxAge ? undefined : nextAgeTo,
    )
  }

  return (
    <Flex justify="space-between" align="center" gap={20} wrap="wrap" width="100%">
      <Flex gap={24} align="center" wrap="wrap">
        <FilterActionList
          label="Статус"
          value={status ?? 'ALL'}
          emptyLabel="Все"
          options={statusOptions}
          onChange={(nextStatus) => {
            onStatusChange(nextStatus === 'ALL' ? undefined : nextStatus)
          }}
        />

        <FilterActionList
          label="Сортировка"
          value={sortValue}
          emptyLabel="не выбрана"
          options={sortOptions}
          onChange={handleSortChange}
        />

        <AgeRangeFilter
          minAge={DEFAULT_MIN_AGE}
          maxAge={maxAge}
          lowerAge={lowerAge}
          upperAge={upperAge}
          onChange={handleAgeChange}
        />
      </Flex>
    </Flex>
  )
}
