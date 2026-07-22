import {
  getTaskFiltersFromSearchParams,
  setTaskFiltersToSearchParams,
} from './taskFilterSearchParams'

describe('taskFilterSearchParams', () => {
  it('читает все фильтры тестовых заданий из URL', () => {
    const searchParams = new URLSearchParams({
      type: 'mcq',
      title: 'SQL',
      status: 'PUBLISHED',
      sortDirection: 'DESC',
      maxScoreFrom: '10',
      isMultiple: 'false',
    })

    expect(getTaskFiltersFromSearchParams(searchParams)).toEqual({
      type: 'MCQ',
      title: 'SQL',
      status: 'PUBLISHED',
      sortDirection: 'DESC',
      maxScoreFrom: 10,
      isMultiple: false,
    })
  })

  it('записывает фильтры и сохраняет посторонние параметры', () => {
    const searchParams = setTaskFiltersToSearchParams(new URLSearchParams('modal=settings'), {
      type: 'OPEN',
      title: 'Python',
      status: 'DRAFT',
      sortDirection: 'ASC',
      maxScoreFrom: 20,
      withCoding: true,
    })

    expect(Object.fromEntries(searchParams)).toEqual({
      modal: 'settings',
      type: 'open',
      title: 'Python',
      status: 'DRAFT',
      sortDirection: 'ASC',
      maxScoreFrom: '20',
      withCoding: 'true',
    })
  })

  it('не переносит специфичный фильтр другого типа', () => {
    const searchParams = setTaskFiltersToSearchParams(
      new URLSearchParams('type=open&withCoding=true'),
      { type: 'MCQ', isMultiple: true },
    )

    expect(searchParams.get('withCoding')).toBeNull()
    expect(searchParams.get('isMultiple')).toBe('true')
  })
})
