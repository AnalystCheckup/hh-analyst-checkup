import type { RegisterFormValues, RegisterRequest } from '../types'

import { apiRequest } from '@/shared/api'

export async function completeRegister(data: RegisterFormValues): Promise<void> {
  await apiRequest<unknown, RegisterRequest>({
    method: 'POST',
    url: '/profile/complete',
    data: {
      firstName: data.name,
      lastName: data.surname,
      middleName: data.middleName ?? null,
    },
  })
}
