import { getRegisterValidationError, normalizeRegisterValues } from './registerForm'

describe('registerForm', () => {
  it('обрезает пробелы в значениях формы', () => {
    expect(
      normalizeRegisterValues({
        name: ' Джон ',
        surname: ' Сина ',
        middleName: ' Сергеевич ',
      }),
    ).toEqual({
      name: 'Джон',
      surname: 'Сина',
      middleName: 'Сергеевич',
    })
  })

  it('преобразует пустое отчество в null', () => {
    expect(normalizeRegisterValues({ name: 'Джон', surname: 'Сина', middleName: '  ' })).toEqual({
      name: 'Джон',
      surname: 'Сина',
      middleName: null,
    })
  })

  it('возвращает ошибку, если имя или фамилия не заполнены', () => {
    expect(getRegisterValidationError({ name: '', surname: '' })).toBe('Заполните имя и фамилию')
  })

  it('возвращает ошибку, если имя или фамилия содержат недопустимые символы', () => {
    expect(getRegisterValidationError({ name: 'Джон123', surname: 'Сина' })).toBe(
      'Фамилия, имя и отчество должны содержать только буквы',
    )
  })

  it('возвращает ошибку, если отчество содержит недопустимые символы', () => {
    expect(
      getRegisterValidationError({
        name: 'Джон',
        surname: 'Сина',
        middleName: 'Сергеевич123',
      }),
    ).toBe('Фамилия, имя и отчество должны содержать только буквы')
  })

  it('не возвращает ошибку для заполненных данных', () => {
    expect(getRegisterValidationError({ name: 'Джон', surname: 'Сина' })).toBeNull()
  })
})
