import { describe, expect, it } from 'vitest'

import { getCandidatePresentation } from './candidatePresentation'

describe('getCandidatePresentation', () => {
  it('строит имя и инициалы из заполненного профиля', () => {
    expect(
      getCandidatePresentation({
        firstName: ' Анна ',
        lastName: 'Алексеева',
        middleName: 'Сергеевна',
        email: 'anna@example.test',
        fallback: 'Кандидат #1',
      }),
    ).toEqual({ displayName: 'Алексеева Анна Сергеевна', initials: 'АА' })
  })

  it('не падает на null и использует email', () => {
    expect(
      getCandidatePresentation({
        firstName: null,
        lastName: null,
        email: 'candidate@example.test',
        fallback: 'Кандидат #2',
      }),
    ).toEqual({ displayName: 'candidate@example.test', initials: 'К' })
  })

  it('использует доступную часть имени', () => {
    expect(
      getCandidatePresentation({
        firstName: null,
        lastName: 'Иванов',
        email: 'candidate@example.test',
        fallback: 'Кандидат #3',
      }),
    ).toEqual({ displayName: 'Иванов', initials: 'И' })
  })
})
