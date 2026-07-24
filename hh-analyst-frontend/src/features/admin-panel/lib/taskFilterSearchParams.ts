import type { Status, TaskFilters, Type } from '../types'

import type { SortDirection } from '@/shared/types/filters'

const FILTER_PARAM_NAMES = [
  'title',
  'status',
  'sortDirection',
  'maxScoreFrom',
  'withCoding',
  'isMultiple',
] as const

const getTaskType = (value: string | null): Type => (value === 'mcq' ? 'MCQ' : 'OPEN')

const getStatus = (value: string | null): Status | undefined =>
  value === 'DRAFT' || value === 'PUBLISHED' || value === 'ARCHIVED' ? value : undefined

const getSortDirection = (value: string | null): SortDirection | undefined =>
  value === 'ASC' || value === 'DESC' ? value : undefined

const getBoolean = (value: string | null): boolean | undefined => {
  if (value === 'true') {
    return true
  }
  if (value === 'false') {
    return false
  }
  return undefined
}

const getMaxScoreFrom = (value: string | null): number | undefined => {
  if (value === null || value.trim() === '') {
    return undefined
  }

  const score = Number(value)

  return Number.isInteger(score) && score >= 1 && score <= 100 ? score : undefined
}

export const getTaskFiltersFromSearchParams = (searchParams: URLSearchParams): TaskFilters => {
  const type = getTaskType(searchParams.get('type'))
  const titleParam = searchParams.get('title')?.trim()
  const title = titleParam === '' ? undefined : titleParam
  const status = getStatus(searchParams.get('status'))
  const sortDirection = getSortDirection(searchParams.get('sortDirection'))
  const maxScoreFrom = getMaxScoreFrom(searchParams.get('maxScoreFrom'))
  const commonFilters = {
    ...(title === undefined ? {} : { title }),
    ...(status === undefined ? {} : { status }),
    ...(sortDirection === undefined ? {} : { sortDirection }),
    ...(maxScoreFrom === undefined ? {} : { maxScoreFrom }),
  }

  if (type === 'OPEN') {
    const withCoding = getBoolean(searchParams.get('withCoding'))

    return {
      type,
      ...commonFilters,
      ...(withCoding === undefined ? {} : { withCoding }),
    }
  }

  const isMultiple = getBoolean(searchParams.get('isMultiple'))

  return {
    type,
    ...commonFilters,
    ...(isMultiple === undefined ? {} : { isMultiple }),
  }
}

export const setTaskFiltersToSearchParams = (
  currentSearchParams: URLSearchParams,
  filters: TaskFilters,
): URLSearchParams => {
  const nextSearchParams = new URLSearchParams(currentSearchParams)

  FILTER_PARAM_NAMES.forEach((paramName) => {
    nextSearchParams.delete(paramName)
  })

  nextSearchParams.set('type', filters.type === 'OPEN' ? 'open' : 'mcq')

  if (filters.title) {
    nextSearchParams.set('title', filters.title)
  }
  if (filters.status) {
    nextSearchParams.set('status', filters.status)
  }
  if (filters.sortDirection) {
    nextSearchParams.set('sortDirection', filters.sortDirection)
  }
  if (filters.maxScoreFrom !== undefined) {
    nextSearchParams.set('maxScoreFrom', filters.maxScoreFrom.toString())
  }
  if (filters.type === 'OPEN' && filters.withCoding !== undefined) {
    nextSearchParams.set('withCoding', filters.withCoding.toString())
  }
  if (filters.type === 'MCQ' && filters.isMultiple !== undefined) {
    nextSearchParams.set('isMultiple', filters.isMultiple.toString())
  }

  return nextSearchParams
}
