import { isAxiosError } from 'axios'

import type { ApiErrorResponse, ApiFieldError } from '../../api'

import type { AppError } from './types'

const isApiFieldError = (value: unknown): value is ApiFieldError => {
  if (typeof value !== 'object' || value === null) {
    return false
  }

  const fieldError = value as Record<string, unknown>

  return typeof fieldError.field === 'string' && typeof fieldError.message === 'string'
}

export const isApiError = (error: unknown): error is ApiErrorResponse => {
  if (typeof error !== 'object' || error === null) {
    return false
  }

  const response = error as Record<string, unknown>

  return (
    typeof response.status === 'number' &&
    typeof response.error === 'string' &&
    typeof response.path === 'string' &&
    typeof response.message === 'string' &&
    (response.fieldErrors === null ||
      (Array.isArray(response.fieldErrors) && response.fieldErrors.every(isApiFieldError)))
  )
}

const getApiErrorResponse = (error: unknown): ApiErrorResponse | null => {
  if (isApiError(error)) {
    return error
  }

  if (isAxiosError<ApiErrorResponse>(error) && isApiError(error.response?.data)) {
    return error.response.data
  }

  return null
}

const createFallbackError = (message: string, isNetworkError: boolean): AppError => ({
  status: 0,
  message,
  fieldErrors: [],
  isAuthError: false,
  isAccessError: false,
  isValidationError: false,
  isNetworkError,
  isServerError: false,
})

export const getErrorStatus = (error: unknown): number | null =>
  (isAxiosError(error) && typeof error.response?.status === 'number'
    ? error.response.status
    : getApiErrorResponse(error)?.status) ?? null

export const getApiErrorMessage = (error: unknown): string | null => {
  const message = getApiErrorResponse(error)?.message.trim()

  if (!message) {
    return null
  }

  return message
}

export const normalizeApiError = (error: unknown, fallbackMessage: string): AppError => {
  const apiError = getApiErrorResponse(error)

  if (!apiError) {
    return createFallbackError(fallbackMessage, isAxiosError(error) && !error.response)
  }

  const { fieldErrors } = apiError
  const status = getErrorStatus(error) ?? apiError.status
  const normalizedFieldErrors = fieldErrors ?? []

  return {
    status,
    message: fallbackMessage,
    fieldErrors: normalizedFieldErrors,
    isAuthError: status === 401,
    isAccessError: status === 403,
    isValidationError: status === 400,
    isNetworkError: status === 0,
    isServerError: status >= 500,
  }
}

export const getErrorMessage = (error: unknown, fallbackMessage: string): string =>
  normalizeApiError(error, fallbackMessage).message

export const getFieldErrors = (error: unknown): ApiFieldError[] =>
  normalizeApiError(error, '').fieldErrors

export const isStatus = (error: unknown, status: number): boolean =>
  getErrorStatus(error) === status
