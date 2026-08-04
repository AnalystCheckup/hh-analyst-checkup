import { apiRequest } from '@/shared/api'

export type AdminLoginRequest = {
  email: string
  password: string
}

export async function loginAdmin({ email, password }: AdminLoginRequest): Promise<void> {
  await apiRequest<unknown, URLSearchParams>({
    method: 'POST',
    url: '/auth/admin/login',
    data: new URLSearchParams({ email, password }),
  })
}
