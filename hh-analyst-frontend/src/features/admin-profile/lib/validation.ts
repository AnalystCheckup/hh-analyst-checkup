const NAME_PATTERN = /^[A-Za-zА-Яа-яЁё -]+$/
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]+$/

export const validateAdminProfile = (
  firstName: string,
  lastName: string,
  password: string,
  passwordConfirmation: string,
): string | null => {
  if (!firstName.trim() || !lastName.trim()) {
    return 'Заполните имя и фамилию'
  }
  if (!NAME_PATTERN.test(firstName.trim()) || !NAME_PATTERN.test(lastName.trim())) {
    return 'Имя и фамилия должны содержать только буквы'
  }
  if (!password) {
    return null
  }
  if (password.length < 8 || password.length > 64 || !PASSWORD_PATTERN.test(password)) {
    return 'Пароль: 8–64 символа, латинские строчные и заглавные буквы, минимум одна цифра'
  }
  if (password !== passwordConfirmation) {
    return 'Пароли не совпадают'
  }
  return null
}
