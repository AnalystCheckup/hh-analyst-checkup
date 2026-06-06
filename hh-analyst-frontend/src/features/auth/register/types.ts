export type RegisterFormValues = {
  name: string
  surname: string
}

export type RegisterRequest = {
  firstName: string
  lastName: string
  password?: string | null
}
