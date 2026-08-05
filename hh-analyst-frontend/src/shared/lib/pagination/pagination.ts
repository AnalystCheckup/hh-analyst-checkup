export const FIRST_PAGE = 1

export type PaginationResult<T> = {
  currentPage: number
  pageCount: number
  hasPagination: boolean
  items: T[]
}

export const parsePageParam = (value: string | null): number | undefined => {
  if (value === null || !/^[1-9]\d*$/.test(value)) {
    return undefined
  }

  return Number(value)
}

export const paginateItems = <T>(
  items: T[],
  page: number,
  pageSize: number,
): PaginationResult<T> => {
  const pageCount = Math.ceil(items.length / pageSize)
  const currentPage = pageCount > 0 ? Math.min(Math.max(FIRST_PAGE, page), pageCount) : FIRST_PAGE

  return {
    currentPage,
    pageCount,
    hasPagination: pageCount > FIRST_PAGE,
    items: items.slice(pageSize * (currentPage - 1), pageSize * currentPage),
  }
}
