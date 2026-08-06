import { Button, Flex, type ResponsiveValue, type StyleProp } from '@hh.ru/magritte-ui'
import { ChevronLeftOutlinedSize16, ChevronRightOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

import './Pagination.scss'

type PaginationProps = {
  position: ResponsiveValue<StyleProp<'justifyContent'>>
  currentPage: number
  onPreviousPage: () => void
  pageCount: number
  onNextPage: () => void
  onPageChange: (page: number) => void
  dataQa?: string
  visibleCount?: number
}

const getVisiblePages = (currentPage: number, pageCount: number, visibleCount: number) => {
  const normalizedVisibleCount = Math.max(1, Math.min(visibleCount, pageCount))
  const halfVisibleCount = Math.floor(normalizedVisibleCount / 2)
  const lastStartPage = pageCount - normalizedVisibleCount + 1
  const startPage = Math.max(1, Math.min(currentPage - halfVisibleCount, lastStartPage))

  return Array.from({ length: normalizedVisibleCount }, (_, index) => startPage + index)
}

export function Pagination({
  position,
  currentPage,
  onPreviousPage,
  pageCount,
  onNextPage,
  onPageChange,
  dataQa = 'pagination',
  visibleCount = 6,
}: PaginationProps) {
  const visiblePages = getVisiblePages(currentPage, pageCount, visibleCount)

  return (
    <Flex gap={12} align="center" justify={position} width="100%">
      <Button
        mode="secondary"
        size="small"
        disabled={currentPage === 1}
        hideLabel
        icon={<ChevronLeftOutlinedSize16 />}
        aria-label="Предыдущая страница"
        onClick={onPreviousPage}
      >
        Предыдущая страница
      </Button>
      <Flex gap={6} align="center" data-qa={dataQa} className="pagination__pages">
        {visiblePages.map((page) => {
          const isCurrentPage = page === currentPage

          return (
            <Button
              key={page}
              mode={isCurrentPage ? 'primary' : 'secondary'}
              style={isCurrentPage ? 'accent' : 'neutral'}
              size="small"
              aria-current={isCurrentPage ? 'page' : undefined}
              aria-label={`Страница ${page.toString()}`}
              data-qa={`${dataQa}-page-${page.toString()}`}
              className={`pagination__page${isCurrentPage ? ' pagination__page_active' : ''}`}
              onClick={() => {
                onPageChange(page)
              }}
            >
              {page}
            </Button>
          )
        })}
      </Flex>
      <Button
        mode="secondary"
        size="small"
        disabled={currentPage === pageCount}
        hideLabel
        icon={<ChevronRightOutlinedSize16 />}
        aria-label="Следующая страница"
        onClick={onNextPage}
      >
        Следующая страница
      </Button>
    </Flex>
  )
}
