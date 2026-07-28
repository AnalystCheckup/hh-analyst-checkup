export type RegisterFormValues = {
  name: string
  surname: string
  middleName?: string | null
}

export type RegisterRequest = {
  firstName: string
  lastName: string
  middleName?: string | null
  password?: string | null
  birthDate?: string | null
  university?: string | null
}
