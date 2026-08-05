import { Route, Routes } from 'react-router'
import { screen, waitFor } from '@testing-library/react'
import { server } from '@tests/msw/server'
import { describe, expect, it, vi } from 'vitest'

import { getProfileUnauthorizedHandler } from './testing/handlers'
import { PrivateRoute } from './PrivateRoute'

import { renderWithProviders } from '@/../tests/render'

vi.mock('@/app/store', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...(actual as object),
    useAppSelector: vi.fn(),
    useAppDispatch: () => vi.fn(),
  }
})

vi.mock('@/entities/session', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...(actual as object),
    selectIsAuthenticated: (state: unknown) => state,
    selectSessionUser: (state: unknown) => state,
    setSessionUser: vi.fn(),
  }
})

vi.mock('@/features/auth/magic-link/api/profile-api', () => ({
  useGetProfileQuery: vi.fn(() => ({
    data: undefined,
    isSuccess: false,
    isError: false,
    isLoading: false,
  })),
}))

import { useAppSelector } from '@/app/store'
import { useGetProfileQuery } from '@/features/auth/magic-link/api/profile-api' // ← добавлен импорт

const mockUseAppSelector = vi.mocked(useAppSelector)

function renderRoute(ui: React.ReactNode, route = '/protected') {
  return renderWithProviders(
    <Routes>
      <Route path="/protected" element={ui} />
      <Route path="/admin-panel" element={ui} />
      <Route path="/401" element={<div>401 страница</div>} />
      <Route path="/403" element={<div>403 страница</div>} />
      <Route path="/admin-login" element={<div>Логин админа</div>} />
    </Routes>,
    { route },
  )
}

describe('PrivateRoute', () => {
  it('показывает children если пользователь авторизован', () => {
    mockUseAppSelector
      .mockReturnValueOnce(true)
      .mockReturnValueOnce({ role: 'CANDIDATE', status: 'COMPLETED' })

    renderRoute(
      <PrivateRoute>
        <div>Защищённая страница</div>
      </PrivateRoute>,
    )

    expect(screen.getByText('Защищённая страница')).toBeInTheDocument()
  })

  it('редиректит на /401 если пользователь не авторизован', async () => {
    server.use(getProfileUnauthorizedHandler)

    vi.mocked(useGetProfileQuery).mockReturnValueOnce({
      data: undefined,
      isSuccess: false,
      isError: true,
      isLoading: false,
    } as unknown as ReturnType<typeof useGetProfileQuery>)

    mockUseAppSelector.mockReturnValueOnce(false).mockReturnValueOnce(null)

    renderRoute(
      <PrivateRoute>
        <div>Защищённая страница</div>
      </PrivateRoute>,
    )

    await waitFor(() => {
      expect(screen.getByText('401 страница')).toBeInTheDocument()
      expect(screen.queryByText('Защищённая страница')).not.toBeInTheDocument()
    })
  })

  it('редиректит на /401 если неавторизованный пользователь открывает роут с requiredRole', async () => {
    vi.mocked(useGetProfileQuery).mockReturnValueOnce({
      data: undefined,
      isSuccess: false,
      isError: true,
      isLoading: false,
    } as unknown as ReturnType<typeof useGetProfileQuery>)

    mockUseAppSelector.mockReturnValueOnce(false).mockReturnValueOnce(null)

    renderRoute(
      <PrivateRoute requiredRole={['ADMIN']}>
        <div>Только для админа</div>
      </PrivateRoute>,
    )

    await waitFor(() => {
      expect(screen.getByText('401 страница')).toBeInTheDocument()
      expect(screen.queryByText('Только для админа')).not.toBeInTheDocument()
    })
  })

  it('редиректит на /admin-login если неавторизованный пользователь открывает админку', async () => {
    vi.mocked(useGetProfileQuery).mockReturnValueOnce({
      data: undefined,
      isSuccess: false,
      isError: true,
      isLoading: false,
    } as unknown as ReturnType<typeof useGetProfileQuery>)

    mockUseAppSelector.mockReturnValueOnce(false).mockReturnValueOnce(null)

    renderRoute(
      <PrivateRoute requiredRole={['ADMIN']}>
        <div>Админка</div>
      </PrivateRoute>,
      '/admin-panel',
    )

    await waitFor(() => {
      expect(screen.getByText('Логин админа')).toBeInTheDocument()
      expect(screen.queryByText('Админка')).not.toBeInTheDocument()
    })
  })

  it('редиректит на /403 если у пользователя не та роль', () => {
    mockUseAppSelector
      .mockReturnValueOnce(true)
      .mockReturnValueOnce({ role: 'CANDIDATE', status: 'COMPLETED' })

    renderRoute(
      <PrivateRoute requiredRole={['ADMIN']}>
        <div>Только для админа</div>
      </PrivateRoute>,
    )

    expect(screen.getByText('403 страница')).toBeInTheDocument()
    expect(screen.queryByText('Только для админа')).not.toBeInTheDocument()
  })

  it('показывает страницу если у пользователя роль ADMIN', () => {
    mockUseAppSelector
      .mockReturnValueOnce(true)
      .mockReturnValueOnce({ role: 'ADMIN', status: 'COMPLETED' })

    renderRoute(
      <PrivateRoute requiredRole={['ADMIN']}>
        <div>Только для админа</div>
      </PrivateRoute>,
    )

    expect(screen.getByText('Только для админа')).toBeInTheDocument()
  })

  it('показывает страницу без requiredRole для любой роли', () => {
    mockUseAppSelector
      .mockReturnValueOnce(true)
      .mockReturnValueOnce({ role: 'CANDIDATE', status: 'COMPLETED' })

    renderRoute(
      <PrivateRoute>
        <div>Общая защищённая страница</div>
      </PrivateRoute>,
    )

    expect(screen.getByText('Общая защищённая страница')).toBeInTheDocument()
  })
})
