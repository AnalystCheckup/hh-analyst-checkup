import { useSearchParams } from 'react-router'

import { isSortBy, isSortDirection, isStatus } from '../lib/filters'
import type { GetCandidatesParams } from '../types'

export function useCandidatesSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const statusParam = searchParams.get('status')
  const sortByParam = searchParams.get('sortBy')
  const sortDirectionParam = searchParams.get('sortDirection')

  const status = isStatus(statusParam) ? statusParam : undefined
  const sortBy = isSortBy(sortByParam) ? sortByParam : undefined
  const sortDirection = isSortDirection(sortDirectionParam) ? sortDirectionParam : 'ASC'

  const params: GetCandidatesParams = {
    status,
    sortBy,
    sortDirection: sortBy ? sortDirection : undefined,
  }

  const updateParams = (nextParams: Partial<GetCandidatesParams>) => {
    const nextSearchParams = new URLSearchParams(searchParams)

    Object.entries(nextParams).forEach(([key, value]) => {
      if (value === undefined) {
        nextSearchParams.delete(key)
        return
      }

      nextSearchParams.set(key, value)
    })

    setSearchParams(nextSearchParams)
  }

  return {
    status,
    sortBy,
    sortDirection,
    params,
    updateParams,
  }
}
