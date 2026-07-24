import type { CreateAdminRequest } from '../types'

import { isValidEmail } from './email'

export const MAX_ADMIN_FIELD_LENGTH = 255
export const MIN_ADMIN_PASSWORD_LENGTH = 8
export const MAX_ADMIN_PASSWORD_LENGTH = 64

export function validateCreateAdmin(values: CreateAdminRequest): string | null {
  const email = values.email.trim()
  const firstName = values.firstName.trim()
  const lastName = values.lastName.trim()

  if (!email) {
    return 'Введите почту администратора'
  }
  if (!isValidEmail(email)) {
    return 'Введите корректную почту'
  }
  if (email.length > MAX_ADMIN_FIELD_LENGTH) {
    return 'Почта не должна превышать 255 символов'
  }
  if (!firstName || !lastName) {
    return 'Заполните имя и фамилию'
  }
  if (firstName.length > MAX_ADMIN_FIELD_LENGTH || lastName.length > MAX_ADMIN_FIELD_LENGTH) {
    return 'Имя и фамилия не должны превышать 255 символов'
  }
  if (!values.password) {
    return 'Введите пароль'
  }
  if (
    values.password.length < MIN_ADMIN_PASSWORD_LENGTH ||
    values.password.length > MAX_ADMIN_PASSWORD_LENGTH
  ) {
    return 'Пароль должен содержать от 8 до 64 символов'
  }

  return null
}
