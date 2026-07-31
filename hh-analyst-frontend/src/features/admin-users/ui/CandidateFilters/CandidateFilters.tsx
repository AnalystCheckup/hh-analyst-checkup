import { Flex } from '@hh.ru/magritte-ui'

import { sortOptions, statusOptions } from '../../lib/filters'
import type {
  CandidateSortField,
  CandidateStatusFilter,
  SortFilterValue,
  SortOptionValue,
} from '../../types'

import { FilterActionList } from './FilterActionList'

import './CandidateFilters.scss'

import type { SortDirection } from '@/shared/types/filters'

export type CandidatesFiltersProps = {
  status: CandidateStatusFilter | undefined
  sortBy: CandidateSortField | undefined
  sortDirection: SortDirection
  onStatusChange: (status: CandidateStatusFilter | undefined) => void
  onSortChange: (sortBy: CandidateSortField | undefined, sortDirection: SortDirection) => void
}

export function CandidatesFilters({
  status,
  sortBy,
  sortDirection,
  onStatusChange,
  onSortChange,
}: CandidatesFiltersProps) {
  const sortValue: SortOptionValue | undefined = sortBy ? `${sortBy}:${sortDirection}` : undefined
  const handleSortChange = (value: SortFilterValue) => {
    if (value === 'NONE') {
      onSortChange(undefined, 'ASC')
      return
    }

    const [nextSortBy, nextSortDirection] = value.split(':') as [CandidateSortField, SortDirection]
    onSortChange(nextSortBy, nextSortDirection)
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
      </Flex>
    </Flex>
  )
}
