import { MemoryRouter } from 'react-router'
import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mockDispatch = vi.fn()
const mockUseGetProfileQuery = vi.fn()

vi.mock('@/app/store', () => ({
  useAppDispatch: () => mockDispatch,
}))

vi.mock('@/features/auth/magic-link/api/profile-api', () => ({
  useGetProfileQuery: (...args: unknown[]) => {
    mockUseGetProfileQuery(...args)
    return { data: undefined }
  },
}))

import { SessionProvider } from './SessionProvider'

function renderProvider(route: string) {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <SessionProvider>
        <div>content</div>
      </SessionProvider>
    </MemoryRouter>,
  )
}

describe('SessionProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('не запрашивает профиль параллельно с авторизацией по magic link', () => {
    renderProvider('/magic-link?token=valid-token')

    expect(screen.getByText('content')).toBeInTheDocument()
    expect(mockUseGetProfileQuery).toHaveBeenCalledWith(undefined, { skip: true })
  })

  it('загружает сессию на остальных страницах', () => {
    renderProvider('/profile')

    expect(mockUseGetProfileQuery).toHaveBeenCalledWith(undefined, { skip: false })
  })
})
