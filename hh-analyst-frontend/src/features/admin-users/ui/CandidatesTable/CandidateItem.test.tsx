import { useLocation } from 'react-router'
import type * as MagritteUI from '@hh.ru/magritte-ui'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { candidateFixture } from '../../testing/fixtures'
import type { SelectionResult } from '../../types'

import { CandidateItem } from './CandidateItem'

import { store } from '@/app/store'
import { clearSession, setSessionUser } from '@/entities/session'

vi.mock('@hh.ru/magritte-ui', async () => {
  const actual = await vi.importActual<typeof MagritteUI>('@hh.ru/magritte-ui')

  return {
    ...actual,
    useBreakpoint: () => ({
      isMobile: false,
    }),
  }
})

vi.mock('./CandidateSelectionResult', () => ({
  CandidateSelectionResult: ({
    onChange,
  }: {
    onChange: (selectionResult: SelectionResult) => void
  }) => (
    <button
      type="button"
      onClick={() => {
        onChange('REJECT')
      }}
    >
      change-status
    </button>
  ),
}))

vi.mock('@/shared/ui/DisableUserDialog', () => ({
  DisableUserDialog: ({ isOpen, onConfirm }: { isOpen: boolean; onConfirm: () => void }) =>
    isOpen ? (
      <button type="button" onClick={onConfirm}>
        confirm-disable
      </button>
    ) : null,
}))

describe('CandidateItem', () => {
  afterEach(() => {
    store.dispatch(clearSession())
  })

  const onCandidateDisable = vi.fn<() => Promise<void>>()

  it('отображает данные кандидата', () => {
    renderWithProviders(
      <CandidateItem
        candidate={candidateFixture}
        onCandidateDisable={onCandidateDisable}
        onSelectionResultChange={vi.fn()}
      />,
    )

    expect(screen.getByText('Иванов Иван Иванович')).toBeInTheDocument()
    expect(screen.getByText('candidate@example.com')).toBeInTheDocument()
    expect(screen.getByText('Возраст: 22')).toBeInTheDocument()
    expect(
      screen.getByText((_, element) => element?.textContent === 'ВУЗ: МГУ'),
    ).toBeInTheDocument()
    expect(screen.getByText('Балл')).toBeInTheDocument()
    expect(screen.getByText('45')).toBeInTheDocument()
  })

  it('передаёт id кандидата и новый статус наверх', async () => {
    const user = userEvent.setup()
    const onSelectionResultChange = vi.fn()

    renderWithProviders(
      <>
        <CandidateItem
          candidate={candidateFixture}
          onCandidateDisable={onCandidateDisable}
          onSelectionResultChange={onSelectionResultChange}
        />
        <LocationProbe />
      </>,
    )

    await user.click(screen.getByRole('button', { name: 'change-status' }))

    expect(onSelectionResultChange).toHaveBeenCalledWith(1, 'REJECT')
    expect(screen.getByTestId('location')).toHaveTextContent('/')
  })

  it('открывает страницу ответов кандидата по клику на плашку', async () => {
    const { user } = renderWithProviders(
      <>
        <CandidateItem
          candidate={candidateFixture}
          onCandidateDisable={onCandidateDisable}
          onSelectionResultChange={vi.fn()}
        />
        <LocationProbe />
      </>,
    )

    await user.click(screen.getByText('Иванов Иван Иванович'))

    expect(screen.getByTestId('location')).toHaveTextContent('/admin-panel/users/reviews/1')
  })

  it('подтверждает отключение кандидата через модалку', async () => {
    const onDisable = vi.fn<() => Promise<void>>().mockResolvedValue(undefined)
    store.dispatch(
      setSessionUser({
        firstName: 'Админ',
        lastName: 'Главный',
        middleName: null,
        role: 'SUPER_ADMIN',
        status: 'COMPLETED',
        birthDate: null,
        age: null,
        universityId: null,
        universityName: null,
        tokenExpiresAt: '2030-01-01T00:00:00.000Z',
      }),
    )

    const { user } = renderWithProviders(
      <CandidateItem
        candidate={candidateFixture}
        onCandidateDisable={onDisable}
        onSelectionResultChange={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Отключить' }))
    await user.click(screen.getByRole('button', { name: 'confirm-disable' }))

    expect(onDisable).toHaveBeenCalledWith(candidateFixture.userId)
  })
})

function LocationProbe() {
  return <span data-testid="location">{useLocation().pathname}</span>
}
