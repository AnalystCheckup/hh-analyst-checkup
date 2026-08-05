import type { ReactNode } from 'react'
import type * as ReactRouter from 'react-router'
import type * as MagritteUI from '@hh.ru/magritte-ui'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'

import { Header } from './Header'

import { store } from '@/app/store'
import { clearSession, type SessionUser, setSessionUser } from '@/entities/session'
import { adminProfileUserFixture } from '@/features/admin-profile/testing/fixtures'

const mockNavigate = vi.fn()
let isMobile = false
const superAdminUser = {
  ...adminProfileUserFixture,
  role: 'SUPER_ADMIN',
  status: 'COMPLETED',
} satisfies SessionUser

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof ReactRouter>('react-router')

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

vi.mock('@hh.ru/magritte-ui', async () => {
  const actual = await vi.importActual<typeof MagritteUI>('@hh.ru/magritte-ui')

  return {
    ...actual,
    ActionList: ({ visible, children }: { visible: boolean; children: ReactNode }) =>
      visible ? <div role="menu">{children}</div> : null,
  }
})

vi.mock('./useHeaderCompact', () => ({
  useHeaderCompact: () => isMobile,
}))

function renderHeader(route = '/admin-panel/tasks') {
  return renderWithProviders(<Header />, { route })
}

describe('Header', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    isMobile = false
    store.dispatch(clearSession())
  })

  it('отображает логотип', () => {
    renderHeader()

    expect(screen.getByAltText('logo')).toBeInTheDocument()
  })

  it('отображает навигацию на десктопе', () => {
    renderHeader()

    expect(screen.getByRole('button', { name: 'Задачи' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Абитуриенты' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Управление админами' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Создать админа' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Настройки' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Профиль' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Меню администратора' })).not.toBeInTheDocument()
  })

  it('показывает управление админами суперадмину', () => {
    store.dispatch(setSessionUser(superAdminUser))

    renderHeader()

    expect(screen.getByRole('button', { name: 'Управление админами' })).toBeInTheDocument()
  })

  it('переходит к управлению админами', async () => {
    const user = userEvent.setup()
    store.dispatch(setSessionUser(superAdminUser))

    renderHeader()

    await user.click(screen.getByRole('button', { name: 'Управление админами' }))

    expect(mockNavigate).toHaveBeenCalledWith('/admin-panel/admins')
  })

  it('переходит на страницу абитуриентов из десктопной навигации', async () => {
    const user = userEvent.setup()

    renderHeader()

    await user.click(screen.getByRole('button', { name: 'Абитуриенты' }))

    expect(mockNavigate).toHaveBeenCalledTimes(1)
    expect(mockNavigate).toHaveBeenCalledWith('/admin-panel/users')
  })

  it('переходит к созданию админа из десктопной навигации', async () => {
    const user = userEvent.setup()

    renderHeader('/admin-panel/tasks?type=open')

    await user.click(screen.getByRole('button', { name: 'Создать админа' }))

    expect(mockNavigate).toHaveBeenCalledTimes(1)
    expect(mockNavigate).toHaveBeenCalledWith('/admin-panel/tasks?type=open&modal=create-admin')
  })

  it('открывает настройки поверх текущей страницы из десктопной навигации', async () => {
    const user = userEvent.setup()

    renderHeader('/admin-panel/users?status=ACTIVE')

    await user.click(screen.getByRole('button', { name: 'Настройки' }))

    expect(mockNavigate).toHaveBeenCalledTimes(1)
    expect(mockNavigate).toHaveBeenCalledWith('/admin-panel/users?status=ACTIVE&modal=settings')
  })

  it('открывает меню администратора на мобилке', async () => {
    const user = userEvent.setup()
    isMobile = true

    renderHeader()

    await user.click(screen.getByRole('button', { name: 'Меню администратора' }))

    expect(screen.getByRole('button', { name: 'Задачи' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Абитуриенты' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Управление админами' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Создать админа' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Настройки' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Профиль' })).toBeInTheDocument()
  })

  it('показывает управление админами суперадмину в мобильном меню', async () => {
    const user = userEvent.setup()
    isMobile = true
    store.dispatch(setSessionUser(superAdminUser))

    renderHeader()

    await user.click(screen.getByRole('button', { name: 'Меню администратора' }))

    expect(screen.getByRole('button', { name: 'Управление админами' })).toBeInTheDocument()
  })

  it('переходит на страницу абитуриентов из мобильного меню', async () => {
    const user = userEvent.setup()
    isMobile = true

    renderHeader()

    await user.click(screen.getByRole('button', { name: 'Меню администратора' }))
    await user.click(screen.getByRole('button', { name: 'Абитуриенты' }))

    expect(mockNavigate).toHaveBeenCalledTimes(1)
    expect(mockNavigate).toHaveBeenCalledWith('/admin-panel/users')
  })
})
