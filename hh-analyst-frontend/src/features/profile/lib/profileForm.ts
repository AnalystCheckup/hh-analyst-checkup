const NAME_PATTERN = /^[A-Za-zА-Яа-яЁё -]+$/

export type ProfileFormValues = {
  firstName: string
  lastName: string
  middleName: string | null
  birthDate: string | null
  university: string | null
}

const normalizeNullableText = (value: string | null): string | null => {
  const normalized = value?.trim()
  if (!normalized) {
    return null
  }

  return normalized
}

export const normalizeProfileValues = (values: ProfileFormValues): ProfileFormValues => ({
  firstName: values.firstName.trim(),
  lastName: values.lastName.trim(),
  middleName: normalizeNullableText(values.middleName),
  birthDate: normalizeNullableText(values.birthDate),
  university: normalizeNullableText(values.university),
})

export const getProfileValidationError = (values: ProfileFormValues): string | null => {
  if (!values.firstName || !values.lastName) {
    return 'Заполните имя и фамилию'
  }

  if (
    !NAME_PATTERN.test(values.firstName) ||
    !NAME_PATTERN.test(values.lastName) ||
    (values.middleName !== null && !NAME_PATTERN.test(values.middleName))
  ) {
    return 'Фамилия, имя и отчество должны содержать только буквы'
  }

  if (values.middleName !== null && values.middleName.length > 255) {
    return 'Отчество не должно превышать 255 символов'
  }

  if (values.university !== null && values.university.length > 255) {
    return 'Название вуза не должно превышать 255 символов'
  }

  if (values.birthDate !== null) {
    const birthDate = new Date(`${values.birthDate}T00:00:00`)
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (Number.isNaN(birthDate.getTime()) || birthDate >= today) {
      return 'Дата рождения должна быть в прошлом'
    }
  }

  return null
}
