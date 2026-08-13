import type { ApiFieldError } from '../../api'

export type AppError = {
  status: number
  message: string
  fieldErrors: ApiFieldError[]
  isAuthError: boolean
  isAccessError: boolean
  isValidationError: boolean
  isNetworkError: boolean
  isServerError: boolean
}
