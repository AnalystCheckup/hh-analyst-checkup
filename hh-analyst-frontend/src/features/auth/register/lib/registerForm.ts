import type { RegisterFormValues } from '../types'

const NAME_PATTERN = /^[A-Za-zА-Яа-яЁё -]+$/

export const normalizeRegisterValues = (values: RegisterFormValues): RegisterFormValues => ({
  name: values.name.trim(),
  surname: values.surname.trim(),
})

export const getRegisterValidationError = (values: RegisterFormValues): string | null => {
  if (!values.name || !values.surname) {
    return 'Заполните имя и фамилию'
  }

  if (!NAME_PATTERN.test(values.name) || !NAME_PATTERN.test(values.surname)) {
    return 'Имя и фамилия должны содержать только буквы'
  }

  return null
}
