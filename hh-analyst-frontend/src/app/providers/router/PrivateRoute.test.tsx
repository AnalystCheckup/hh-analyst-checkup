import { Provider } from 'react-redux'
import { MemoryRouter, Route, Routes } from 'react-router'
import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { PrivateRoute } from './PrivateRoute'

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

vi.mock('@/features/auth/magic-link/api/profile.api', () => ({
  useGetProfileQuery: vi.fn(() => ({
    data: undefined,
    isSuccess: false,
    isError: false,
    isLoading: false,
  })),
}))

import { store, useAppSelector } from '@/app/store'
const mockUseAppSelector = vi.mocked(useAppSelector)

function renderWithRouter(ui: React.ReactNode) {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/protected']}>
        <Routes>
          <Route path="/protected" element={ui} />
          <Route path="/401" element={<div>401 страница</div>} />
          <Route path="/403" element={<div>403 страница</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  )
}

describe('PrivateRoute', () => {
  it('показывает children если пользователь авторизован', () => {
    mockUseAppSelector
      .mockReturnValueOnce(true)
      .mockReturnValueOnce({ role: 'CANDIDATE', status: 'COMPLETED' })

    renderWithRouter(
      <PrivateRoute>
        <div>Защищённая страница</div>
      </PrivateRoute>,
    )

    expect(screen.getByText('Защищённая страница')).toBeInTheDocument()
  })

  it('редиректит на /401 если пользователь не авторизован', async () => {
    mockUseAppSelector.mockReturnValueOnce(false).mockReturnValueOnce(null)

    renderWithRouter(
      <PrivateRoute>
        <div>Защищённая страница</div>
      </PrivateRoute>,
    )

    await waitFor(() => {
      expect(screen.getByText('401 страница')).toBeInTheDocument()
      expect(screen.queryByText('Защищённая страница')).not.toBeInTheDocument()
    })
  })

  it('редиректит на /403 если у пользователя не та роль', () => {
    mockUseAppSelector
      .mockReturnValueOnce(true)
      .mockReturnValueOnce({ role: 'CANDIDATE', status: 'COMPLETED' })

    renderWithRouter(
      <PrivateRoute requiredRole="ADMIN">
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

    renderWithRouter(
      <PrivateRoute requiredRole="ADMIN">
        <div>Только для админа</div>
      </PrivateRoute>,
    )

    expect(screen.getByText('Только для админа')).toBeInTheDocument()
  })

  it('показывает страницу без requiredRole для любой роли', () => {
    mockUseAppSelector
      .mockReturnValueOnce(true)
      .mockReturnValueOnce({ role: 'CANDIDATE', status: 'COMPLETED' })

    renderWithRouter(
      <PrivateRoute>
        <div>Общая защищённая страница</div>
      </PrivateRoute>,
    )

    expect(screen.getByText('Общая защищённая страница')).toBeInTheDocument()
  })
})
