import { getProfileValidationError, normalizeProfileValues } from './profileForm'

import { toId } from '@/shared/types/ids'

const validValues = {
  firstName: 'Иван',
  lastName: 'Иванов',
  middleName: 'Иванович',
  birthDate: '2002-04-12',
  universityId: toId(1, 'University'),
}

describe('profileForm', () => {
  it('нормализует обязательные и необязательные поля', () => {
    expect(
      normalizeProfileValues({
        firstName: ' Иван ',
        lastName: ' Иванов ',
        middleName: ' ',
        birthDate: '',
        universityId: toId(1, 'University'),
      }),
    ).toEqual({
      firstName: 'Иван',
      lastName: 'Иванов',
      middleName: null,
      birthDate: null,
      universityId: toId(1, 'University'),
    })
  })

  it('принимает корректные данные кандидата', () => {
    expect(getProfileValidationError(validValues)).toBeNull()
  })

  it('проверяет отчество', () => {
    expect(getProfileValidationError({ ...validValues, middleName: 'Иванович123' })).toBe(
      'Фамилия, имя и отчество должны содержать только буквы',
    )
  })

  it('не принимает дату рождения из будущего', () => {
    expect(getProfileValidationError({ ...validValues, birthDate: '2999-01-01' })).toBe(
      'Дата рождения должна быть в прошлом',
    )
  })
})
