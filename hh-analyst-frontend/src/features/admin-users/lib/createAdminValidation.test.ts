import { describe, expect, it } from 'vitest'

import { validateCreateAdmin } from './createAdminValidation'

const validRequest = {
  email: 'admin@example.com',
  firstName: 'Иван',
  lastName: 'Иванов',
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

  it('проверяет ограничение длины имени и фамилии', () => {
    expect(validateCreateAdmin({ ...validRequest, firstName: 'x'.repeat(256) })).toBe(
      'Имя и фамилия не должны превышать 255 символов',
    )
  })
})
