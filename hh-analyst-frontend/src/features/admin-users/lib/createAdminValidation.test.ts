import { describe, expect, it } from 'vitest'

import { validateCreateAdmin } from './createAdminValidation'

const validRequest = {
  email: 'admin@example.com',
  firstName: 'Иван',
  lastName: 'Иванов',
  password: 'password',
}

describe('validateCreateAdmin', () => {
  it('принимает контракт, валидный для бэкенда', () => {
    expect(validateCreateAdmin(validRequest)).toBeNull()
  })

  it('проверяет email', () => {
    expect(validateCreateAdmin({ ...validRequest, email: 'invalid' })).toBe(
      'Введите корректную почту',
    )
  })

  it('требует имя и фамилию', () => {
    expect(validateCreateAdmin({ ...validRequest, firstName: '' })).toBe('Заполните имя и фамилию')
  })

  it('повторяет ограничение пароля 8-64 символа', () => {
    expect(validateCreateAdmin({ ...validRequest, password: 'short' })).toBe(
      'Пароль должен содержать от 8 до 64 символов',
    )
    expect(validateCreateAdmin({ ...validRequest, password: 'x'.repeat(65) })).toBe(
      'Пароль должен содержать от 8 до 64 символов',
    )
  })
})
