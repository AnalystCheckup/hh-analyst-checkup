import { MemoryRouter, Route, Routes } from 'react-router'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { PrivateRoute } from './PrivateRoute'

vi.mock('@/app/store', () => ({
  useAppSelector: vi.fn(),
}))

import { useAppSelector } from '@/app/store'
const mockUseAppSelector = vi.mocked(useAppSelector)

vi.mock('@/entities/session', () => ({
  selectIsAuthenticated: (state: unknown) => state,
  selectSessionUser: (state: unknown) => state,
}))

function renderWithRouter(ui: React.ReactNode) {
  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route path="/protected" element={ui} />
        <Route path="/401" element={<div>401 страница</div>} />
        <Route path="/403" element={<div>403 страница</div>} />
      </Routes>
    </MemoryRouter>,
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

  it('редиректит на /401 если пользователь не авторизован', () => {
    mockUseAppSelector.mockReturnValueOnce(false).mockReturnValueOnce(null)

    renderWithRouter(
      <PrivateRoute>
        <div>Защищённая страница</div>
      </PrivateRoute>,
    )

    expect(screen.getByText('401 страница')).toBeInTheDocument()
    expect(screen.queryByText('Защищённая страница')).not.toBeInTheDocument()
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
