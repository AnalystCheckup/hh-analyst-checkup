import type { RegisterFormValues } from '../types'

const NAME_PATTERN = /^[A-Za-zА-Яа-яЁё -]+$/

export const normalizeRegisterValues = (values: RegisterFormValues): RegisterFormValues => {
  const middleName = values.middleName?.trim()

  return {
    name: values.name.trim(),
    surname: values.surname.trim(),
    middleName: middleName === undefined || middleName === '' ? null : middleName,
  }
}

export const getRegisterValidationError = (values: RegisterFormValues): string | null => {
  if (!values.name || !values.surname) {
    return 'Заполните имя и фамилию'
  }

  if (
    !NAME_PATTERN.test(values.name) ||
    !NAME_PATTERN.test(values.surname) ||
    (values.middleName !== null &&
      values.middleName !== undefined &&
      !NAME_PATTERN.test(values.middleName))
  ) {
    return 'Фамилия, имя и отчество должны содержать только буквы'
  }

  return null
}
