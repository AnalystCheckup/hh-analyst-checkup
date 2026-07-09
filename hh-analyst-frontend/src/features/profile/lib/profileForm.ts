const NAME_PATTERN = /^[A-Za-zА-Яа-яЁё -]+$/

export type ProfileFormValues = {
  firstName: string
  lastName: string
}

export const normalizeProfileValues = (values: ProfileFormValues): ProfileFormValues => ({
  firstName: values.firstName.trim(),
  lastName: values.lastName.trim(),
})

export const getProfileValidationError = (values: ProfileFormValues): string | null => {
  if (!values.firstName || !values.lastName) {
    return 'Заполните имя и фамилию'
  }

  if (!NAME_PATTERN.test(values.firstName) || !NAME_PATTERN.test(values.lastName)) {
    return 'Имя и фамилия должны содержать только буквы'
  }

  return null
}
