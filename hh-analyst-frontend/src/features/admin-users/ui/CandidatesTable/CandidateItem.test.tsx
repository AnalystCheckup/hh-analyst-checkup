import { useLocation } from 'react-router'
import type * as MagritteUI from '@hh.ru/magritte-ui'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import { candidateFixture } from '../../testing/fixtures'
import type { SelectionResult } from '../../types'

import { CandidateItem } from './CandidateItem'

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

describe('CandidateItem', () => {
  it('отображает данные кандидата', () => {
    renderWithProviders(
      <CandidateItem candidate={candidateFixture} onSelectionResultChange={vi.fn()} />,
    )

    expect(screen.getByText('Иванов Иван Иванович')).toBeInTheDocument()
    expect(screen.getByText('candidate@example.com')).toBeInTheDocument()
    expect(screen.getByText('Возраст: 22')).toBeInTheDocument()
    expect(screen.getByText('Вуз: МГУ')).toBeInTheDocument()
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
        <CandidateItem candidate={candidateFixture} onSelectionResultChange={vi.fn()} />
        <LocationProbe />
      </>,
    )

    await user.click(screen.getByText('Иванов Иван Иванович'))

    expect(screen.getByTestId('location')).toHaveTextContent('/admin-panel/users/reviews/1')
  })
})

function LocationProbe() {
  return <span data-testid="location">{useLocation().pathname}</span>
}
