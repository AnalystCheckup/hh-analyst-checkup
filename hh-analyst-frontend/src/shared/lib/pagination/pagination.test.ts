import { describe, expect, it } from 'vitest'

import { paginateItems, parsePageParam } from './pagination'

describe('pagination', () => {
  it('парсит положительный номер страницы', () => {
    expect(parsePageParam('1')).toBe(1)
    expect(parsePageParam('25')).toBe(25)
  })

  it.each([null, '', '0', '-1', '1.5', 'page'])(
    'возвращает undefined для некорректного page=%s',
    (value) => {
      expect(parsePageParam(value)).toBeUndefined()
    },
  )

  it('возвращает элементы текущей страницы', () => {
    expect(paginateItems([1, 2, 3, 4, 5], 2, 2)).toEqual({
      currentPage: 2,
      pageCount: 3,
      hasPagination: true,
      items: [3, 4],
    })
  })

  it('ограничивает страницу доступным диапазоном', () => {
    expect(paginateItems([1, 2, 3], 10, 2)).toEqual({
      currentPage: 2,
      pageCount: 2,
      hasPagination: true,
      items: [3],
    })
  })

  it('возвращает первую страницу для пустого списка', () => {
    expect(paginateItems([], 3, 10)).toEqual({
      currentPage: 1,
      pageCount: 0,
      hasPagination: false,
      items: [],
    })
  })
})
