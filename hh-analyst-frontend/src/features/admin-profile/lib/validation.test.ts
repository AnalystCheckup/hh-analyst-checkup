import { describe, expect, it } from 'vitest'

import { validateAdminProfile } from './validation'

describe('validateAdminProfile', () => {
  it('allows saving names without changing password', () => {
    expect(validateAdminProfile('Анна', 'Иванова', '', '')).toBeNull()
  })

  it('accepts a valid matching password', () => {
    expect(validateAdminProfile('Анна', 'Иванова', 'Password1', 'Password1')).toBeNull()
  })

  it('rejects password that backend will not accept', () => {
    expect(validateAdminProfile('Анна', 'Иванова', 'password', 'password')).toContain('8–64')
  })

  it('rejects different passwords', () => {
    expect(validateAdminProfile('Анна', 'Иванова', 'Password1', 'Password2')).toBe(
      'Пароли не совпадают',
    )
  })
})
