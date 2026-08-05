import { useCallback, useEffect, useRef } from 'react'

import { FIRST_PAGE } from './constants'
import { paginateItems } from './pagination'

import { scrollToTop } from '@/shared/lib/scrollToTop'

type UsePaginationParams<T> = {
  items: T[]
  page: number
  pageSize: number
  onPageChange: (page: number) => void
}

export function usePagination<T>({ items, page, pageSize, onPageChange }: UsePaginationParams<T>) {
  const shouldScrollAfterPageChangeRef = useRef(false)

  const pagination = paginateItems(items, page, pageSize)
  const { currentPage, pageCount } = pagination

  useEffect(() => {
    if (pageCount > 0 && page > pageCount) {
      onPageChange(pageCount)
    }
  }, [onPageChange, page, pageCount])

  useEffect(() => {
    if (!shouldScrollAfterPageChangeRef.current) {
      return
    }

    shouldScrollAfterPageChangeRef.current = false
    scrollToTop()
  }, [currentPage])

  const goToPage = useCallback(
    (nextPage: number): void => {
      if (pageCount === 0) {
        return
      }

      const normalizedPage = Math.min(pageCount, Math.max(FIRST_PAGE, nextPage))

      if (normalizedPage === currentPage) {
        return
      }

      shouldScrollAfterPageChangeRef.current = true
      onPageChange(normalizedPage)
    },
    [currentPage, onPageChange, pageCount],
  )

  const goToPreviousPage = useCallback((): void => {
    goToPage(currentPage - 1)
  }, [currentPage, goToPage])

  const goToNextPage = useCallback((): void => {
    goToPage(currentPage + 1)
  }, [currentPage, goToPage])

  return {
    ...pagination,
    goToPage,
    goToPreviousPage,
    goToNextPage,
  }
}
