import type { TaskFilters } from '../types'

export const getActiveTaskFiltersCount = (filters: TaskFilters): number => {
  let count = 0

  if (filters.status !== undefined) {
    count += 1
  }
  if (filters.sortDirection !== undefined) {
    count += 1
  }
  if (filters.maxScoreFrom !== undefined) {
    count += 1
  }

  if (filters.type === 'OPEN' && filters.withCoding !== undefined) {
    count += 1
  }
  if (filters.type === 'MCQ' && filters.isMultiple !== undefined) {
    count += 1
  }

  return count
}
