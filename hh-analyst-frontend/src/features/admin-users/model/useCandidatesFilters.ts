import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'

import { isSortBy, isSortDirection, isStatus } from '../lib/filters'
import type { CandidatesSearchParams, GetCandidatesParams } from '../types'

import { FIRST_PAGE, parsePageParam } from '@/shared/lib/pagination'

export function useCandidatesSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const statusParam = searchParams.get('status')
  const sortByParam = searchParams.get('sortBy')
  const sortDirectionParam = searchParams.get('sortDirection')
  const pageParam = parsePageParam(searchParams.get('page'))

  const status = isStatus(statusParam) ? statusParam : undefined
  const sortBy = isSortBy(sortByParam) ? sortByParam : undefined
  const sortDirection = isSortDirection(sortDirectionParam) ? sortDirectionParam : 'ASC'
  const page = pageParam ?? FIRST_PAGE

  const params: GetCandidatesParams = useMemo(
    () => ({
      status,
      sortBy,
      sortDirection: sortBy ? sortDirection : undefined,
    }),
    [sortBy, sortDirection, status],
  )

  const updateParams = useCallback(
    (nextParams: Partial<CandidatesSearchParams>) => {
      const nextSearchParams = new URLSearchParams(searchParams)

      Object.entries(nextParams).forEach(([key, value]) => {
        if (value === undefined) {
          nextSearchParams.delete(key)
          return
        }

        nextSearchParams.set(key, String(value))
      })

      setSearchParams(nextSearchParams)
    },
    [setSearchParams, searchParams],
  )

  return {
    status,
    sortBy,
    sortDirection,
    page,
    params,
    updateParams,
  }
}
