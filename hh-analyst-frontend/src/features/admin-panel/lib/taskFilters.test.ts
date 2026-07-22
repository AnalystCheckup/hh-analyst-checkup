import { getActiveTaskFiltersCount } from './taskFilters'

describe('getActiveTaskFiltersCount', () => {
  it('не считает тип задачи активным фильтром', () => {
    expect(getActiveTaskFiltersCount({ type: 'OPEN' })).toBe(0)
  })

  it('считает общие и специфичные фильтры', () => {
    expect(
      getActiveTaskFiltersCount({
        type: 'MCQ',
        status: 'PUBLISHED',
        maxScoreFrom: 10,
        isMultiple: false,
      }),
    ).toBe(3)
  })
})
