import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router'
import { renderHook } from '@testing-library/react'
import { AxiosError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockNavigate = vi.fn()
const mockDispatch = vi.fn()

vi.mock('react-router', async () => {
  const actual = await vi.importActual('react-router')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('@/app/store', () => ({
  useAppDispatch: () => mockDispatch,
}))

vi.mock('../api/magic-link.api', () => ({
  completeMagicLink: vi.fn(),
}))

vi.mock('@/shared/api', () => ({
  apiRequest: vi.fn(),
}))

import { completeMagicLink } from '../api/magic-link.api'

import { useMagicLink } from './useMagicLink'

import { setSessionUser } from '@/entities/session'
import { apiRequest } from '@/shared/api'
import { toId } from '@/shared/types/ids'

const mockCompleteMagicLink = vi.mocked(completeMagicLink)
const mockApiRequest = vi.mocked(apiRequest)

const unauthorizedError = {
  status: 401,
  error: 'Unauthorized',
  message: 'Magic link is invalid or expired',
  path: '/auth/magicLink',
  fieldErrors: null,
}

const adminUser = {
  firstName: 'Иван',
  lastName: 'Иванов',
  middleName: null,
  role: 'ADMIN' as const,
  status: 'COMPLETED' as const,
  birthDate: null,
  age: null,
  universityId: null,
  universityName: null,
  tokenExpiresAt: '2030-01-01T00:00:00.000Z',
}

const superAdminUser = {
  ...adminUser,
  role: 'SUPER_ADMIN' as const,
}

const candidateUser = {
  firstName: 'Мария',
  lastName: 'Петрова',
  middleName: 'Сергеевна',
  role: 'CANDIDATE' as const,
  status: 'COMPLETED' as const,
  birthDate: '2002-04-12',
  age: 24,
  universityId: toId(1, 'University'),
  universityName: 'МГУ',
  tokenExpiresAt: '2030-01-01T00:00:00.000Z',
}

function wrapper(initialEntries: string[]) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
  }
}

describe('useMagicLink', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('редиректит на /401 если токен отсутствует в URL', async () => {
    renderHook(
      () => {
        useMagicLink()
      },
      {
        wrapper: wrapper(['/?no-token=true']),
      },
    )

    await vi.waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/401', { replace: true })
    })
  })

  it('авторизует ADMIN и редиректит на /admin-panel', async () => {
    mockCompleteMagicLink.mockResolvedValueOnce(undefined)
    mockApiRequest.mockResolvedValueOnce(adminUser)

    renderHook(
      () => {
        useMagicLink()
      },
      {
        wrapper: wrapper(['/?token=valid-admin-token']),
      },
    )

    await vi.waitFor(() => {
      expect(mockCompleteMagicLink).toHaveBeenCalledWith('valid-admin-token')
      expect(mockDispatch).toHaveBeenCalledWith(setSessionUser(adminUser))
      expect(mockNavigate).toHaveBeenCalledWith('/admin-panel', { replace: true })
    })
  })

  it('авторизует SUPER_ADMIN и редиректит на /admin-panel', async () => {
    mockCompleteMagicLink.mockResolvedValueOnce(undefined)
    mockApiRequest.mockResolvedValueOnce(superAdminUser)

    renderHook(
      () => {
        useMagicLink()
      },
      {
        wrapper: wrapper(['/?token=valid-super-admin-token']),
      },
    )

    await vi.waitFor(() => {
      expect(mockCompleteMagicLink).toHaveBeenCalledWith('valid-super-admin-token')
      expect(mockDispatch).toHaveBeenCalledWith(setSessionUser(superAdminUser))
      expect(mockNavigate).toHaveBeenCalledWith('/admin-panel', { replace: true })
    })
  })

  it('авторизует CANDIDATE и редиректит на /profile', async () => {
    mockCompleteMagicLink.mockResolvedValueOnce(undefined)
    mockApiRequest.mockResolvedValueOnce(candidateUser)

    renderHook(
      () => {
        useMagicLink()
      },
      {
        wrapper: wrapper(['/?token=valid-candidate-token']),
      },
    )

    await vi.waitFor(() => {
      expect(mockDispatch).toHaveBeenCalledWith(setSessionUser(candidateUser))
      expect(mockNavigate).toHaveBeenCalledWith('/profile', { replace: true })
    })
  })

  it('редиректит на /401 если completeMagicLink вернул ошибку (невалидный токен)', async () => {
    mockCompleteMagicLink.mockRejectedValueOnce(unauthorizedError)

    renderHook(
      () => {
        useMagicLink()
      },
      {
        wrapper: wrapper(['/?token=expired-token']),
      },
    )

    await vi.waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/401', { replace: true })
    })
  })

  it('редиректит на /401 если GET /profile вернул ошибку', async () => {
    mockCompleteMagicLink.mockResolvedValueOnce(undefined)
    mockApiRequest.mockRejectedValue(unauthorizedError)

    renderHook(
      () => {
        useMagicLink()
      },
      {
        wrapper: wrapper(['/?token=valid-token']),
      },
    )

    await vi.waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/401', { replace: true })
    })
    expect(mockApiRequest).toHaveBeenCalledTimes(3)
  })

  it('показывает понятную ошибку, если сервер недоступен', async () => {
    mockCompleteMagicLink.mockRejectedValueOnce(new AxiosError('Network Error'))

    const { result } = renderHook(() => useMagicLink(), {
      wrapper: wrapper(['/?token=valid-token']),
    })

    await vi.waitFor(() => {
      expect(result.current.error).toBe(
        'Не удалось выполнить вход. Проверьте подключение и попробуйте открыть ссылку ещё раз.',
      )
    })
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('не запускает авторизацию дважды (защита от double-invoke)', async () => {
    mockCompleteMagicLink.mockResolvedValue(undefined)
    mockApiRequest.mockResolvedValue(adminUser)

    const { rerender } = renderHook(
      () => {
        useMagicLink()
      },
      {
        wrapper: wrapper(['/?token=some-token']),
      },
    )

    rerender()

    await vi.waitFor(() => {
      expect(mockCompleteMagicLink).toHaveBeenCalledTimes(1)
    })
  })

  it('редиректит на / если статус пользователя INVITED', async () => {
    mockCompleteMagicLink.mockResolvedValueOnce(undefined)
    mockApiRequest.mockResolvedValueOnce({
      ...adminUser,
      status: 'INVITED' as const,
      firstName: null,
      lastName: null,
    })

    renderHook(
      () => {
        useMagicLink()
      },
      {
        wrapper: wrapper(['/?token=valid-token']),
      },
    )

    await vi.waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/', { replace: true })
    })
  })
})
