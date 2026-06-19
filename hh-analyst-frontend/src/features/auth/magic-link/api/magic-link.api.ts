import { apiRequest } from '@/shared/api'

export async function completeMagicLink(token: string): Promise<void> {
  await apiRequest<unknown, URLSearchParams>({
    method: 'POST',
    url: '/auth/magicLink',
    data: new URLSearchParams({ token }),
  }).catch((error: unknown) => {
    console.error('[AUTH] Magic link error:', error)
    throw error
  })
}
