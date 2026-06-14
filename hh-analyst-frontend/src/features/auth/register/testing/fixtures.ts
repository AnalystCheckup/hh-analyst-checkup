import type { RegisterFormValues, RegisterRequest } from '../types'

import type { ApiErrorResponse } from '@/shared/api'

export const registerFormValuesFixture: RegisterFormValues = {
  name: 'Иван',
  surname: 'Иванов',
}

export const registerRequestFixture: RegisterRequest = {
  firstName: 'Иван',
  lastName: 'Иванов',
}

export const registerErrorFixture: ApiErrorResponse = {
  status: 400,
  error: 'Bad Request',
  message: 'Request validation failed',
  path: '/api/profile/complete',
  fieldErrors: [
    {
      field: 'firstName',
      message: 'must not be blank',
    },
  ],
}
