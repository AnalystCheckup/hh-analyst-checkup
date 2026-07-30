import { getProfileValidationError, normalizeProfileValues } from './profileForm'

const validValues = {
  firstName: 'Иван',
  lastName: 'Иванов',
  middleName: 'Иванович',
  birthDate: '2002-04-12',
  university: 'МГУ',
}

describe('profileForm', () => {
  it('нормализует обязательные и необязательные поля', () => {
    expect(
      normalizeProfileValues({
        firstName: ' Иван ',
        lastName: ' Иванов ',
        middleName: ' ',
        birthDate: '',
        university: ' МГУ ',
      }),
    ).toEqual({
      firstName: 'Иван',
      lastName: 'Иванов',
      middleName: null,
      birthDate: null,
      university: 'МГУ',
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
