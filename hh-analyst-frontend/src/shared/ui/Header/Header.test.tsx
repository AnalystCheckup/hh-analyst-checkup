import type * as ReactRouter from 'react-router'
import type * as MagritteUI from '@hh.ru/magritte-ui'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'

import { Header } from './Header'

const mockNavigate = vi.fn()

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
    useBreakpoint: () => ({ isMobile: false }),
  }
})

function renderHeader() {
  return renderWithProviders(<Header />)
}

describe('Header', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('отображает логотип', () => {
    renderHeader()

    expect(screen.getByAltText('logo')).toBeInTheDocument()
  })

  it('отображает кнопку профиля', () => {
    renderHeader()

    expect(screen.getByRole('button', { name: 'Профиль' })).toBeInTheDocument()
  })

  it('переходит на страницу профиля по нажатию кнопки', async () => {
    const user = userEvent.setup()

    renderHeader()

    await user.click(screen.getByRole('button', { name: 'Профиль' }))

    expect(mockNavigate).toHaveBeenCalledTimes(1)
    expect(mockNavigate).toHaveBeenCalledWith('/profile')
  })
})
