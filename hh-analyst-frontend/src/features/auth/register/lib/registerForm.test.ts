import { getRegisterValidationError, normalizeRegisterValues } from './registerForm'

describe('registerForm', () => {
  it('обрезает пробелы в значениях формы', () => {
    expect(normalizeRegisterValues({ name: ' Джон ', surname: ' Сина ' })).toEqual({
      name: 'Джон',
      surname: 'Сина',
    })
  })

  it('возвращает ошибку, если имя или фамилия не заполнены', () => {
    expect(getRegisterValidationError({ name: '', surname: '' })).toBe('Заполните имя и фамилию')
  })

  it('возвращает ошибку, если имя или фамилия содержат недопустимые символы', () => {
    expect(getRegisterValidationError({ name: 'Джон123', surname: 'Сина' })).toBe(
      'Имя и фамилия должны содержать только буквы',
    )
  })

  it('не возвращает ошибку для заполненных данных', () => {
    expect(getRegisterValidationError({ name: 'Джон', surname: 'Сина' })).toBeNull()
  })
})
