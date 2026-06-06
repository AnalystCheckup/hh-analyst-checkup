export type ApiFieldError = {
  field: string
  message: string
}

export type ApiErrorResponse = {
  status: number
  error: string
  message: string
  path: string
  fieldErrors: ApiFieldError[] | null
}
