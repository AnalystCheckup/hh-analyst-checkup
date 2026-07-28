import { useSearchParams } from 'react-router'

import { isSortBy, isSortDirection, isStatus, parseAgeParam } from '../lib/filters'
import type { GetCandidatesParams } from '../types'

export function useCandidatesSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams()

  const statusParam = searchParams.get('status')
  const sortByParam = searchParams.get('sortBy')
  const sortDirectionParam = searchParams.get('sortDirection')
  const ageFromParam = parseAgeParam(searchParams.get('ageFrom'))
  const ageToParam = parseAgeParam(searchParams.get('ageTo'))

  const status = isStatus(statusParam) ? statusParam : undefined
  const sortBy = isSortBy(sortByParam) ? sortByParam : undefined
  const sortDirection = isSortDirection(sortDirectionParam) ? sortDirectionParam : 'ASC'
  const hasValidAgeRange =
    ageFromParam === undefined || ageToParam === undefined || ageFromParam <= ageToParam
  const ageFrom = hasValidAgeRange ? ageFromParam : undefined
  const ageTo = hasValidAgeRange ? ageToParam : undefined

  const params: GetCandidatesParams = {
    status,
    sortBy,
    sortDirection: sortBy ? sortDirection : undefined,
    ageFrom,
    ageTo,
  }

  const updateParams = (nextParams: Partial<GetCandidatesParams>) => {
    const nextSearchParams = new URLSearchParams(searchParams)

    Object.entries(nextParams).forEach(([key, value]) => {
      if (value === undefined) {
        nextSearchParams.delete(key)
        return
      }

      nextSearchParams.set(key, String(value))
    })

    setSearchParams(nextSearchParams)
  }

  return {
    status,
    sortBy,
    sortDirection,
    ageFrom,
    ageTo,
    params,
    updateParams,
  }
}
