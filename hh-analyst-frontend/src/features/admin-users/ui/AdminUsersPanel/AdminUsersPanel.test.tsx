import type * as MagritteUI from '@hh.ru/magritte-ui'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { candidateFixture } from '../../testing/fixtures'
import type { Candidate } from '../../types'

import { AdminUsersPanel } from './AdminUsersPanel'

const closeModal = vi.fn()
const openCreateCandidate = vi.fn()
const handleAdminsCreated = vi.fn()
const handleCandidatesCreated = vi.fn()
const handleSelectionResultChange = vi.fn()
const updateParams = vi.fn()

let candidatesMock: Candidate[] = []

vi.mock('@hh.ru/magritte-ui', async () => {
  const actual = await vi.importActual<typeof MagritteUI>('@hh.ru/magritte-ui')

  return {
    ...actual,
    useBreakpoint: () => ({
      isMobile: false,
    }),
  }
})

vi.mock('../../model/useAdminUsersModals', () => ({
  useAdminUsersModals: () => ({
    closeModal,
    isCreateAdminOpen: false,
    isCreateCandidateOpen: false,
    openCreateCandidate,
  }),
}))

vi.mock('../../model/useCandidates', () => ({
  useCandidates: () => ({
    candidates: candidatesMock,
    handleAdminsCreated,
    handleCandidatesCreated,
    handleSelectionResultChange,
  }),
}))

vi.mock('../../model/useCandidatesFilters', () => ({
  useCandidatesSearchParams: () => ({
    status: undefined,
    sortBy: undefined,
    sortDirection: 'ASC',
    ageFrom: undefined,
    ageTo: undefined,
    updateParams,
  }),
}))

vi.mock('../CandidateFilters/CandidateFilters', () => ({
  CandidatesFilters: ({
    onStatusChange,
    onSortChange,
    onAgeChange,
  }: {
    onStatusChange: (status: 'PENDING' | 'PASS' | 'REJECT' | undefined) => void
    onSortChange: (
      sortBy: 'FULL_NAME' | 'TOTAL_SCORE' | 'UNIVERSITY' | undefined,
      sortDirection: 'ASC' | 'DESC',
    ) => void
    onAgeChange: (ageFrom: number | undefined, ageTo: number | undefined) => void
  }) => (
    <div>
      <button
        type="button"
        onClick={() => {
          onStatusChange('PASS')
        }}
      >
        status-pass
      </button>
      <button
        type="button"
        onClick={() => {
          onSortChange('TOTAL_SCORE', 'DESC')
        }}
      >
        sort-score-desc
      </button>
      <button
        type="button"
        onClick={() => {
          onSortChange(undefined, 'ASC')
        }}
      >
        sort-none
      </button>
      <button
        type="button"
        onClick={() => {
          onAgeChange(18, 25)
        }}
      >
        age-18-25
      </button>
    </div>
  ),
}))

vi.mock('../CandidatesTable/CandidatesTable', () => ({
  CandidatesTable: ({ candidates }: { candidates: Array<{ email: string }> }) => (
    <div>
      {candidates.map((candidate) => (
        <div key={candidate.email}>{candidate.email}</div>
      ))}
    </div>
  ),
}))

vi.mock('../CreateAdminModal/CreateAdminModal', () => ({
  CreateAdminModal: ({ isOpen }: { isOpen: boolean }) => (
    <div>{isOpen ? 'create-admin-open' : 'create-admin-closed'}</div>
  ),
}))

vi.mock('../CreateCandidateModal/CreateCandidateModal', () => ({
  CreateCandidateModal: ({ isOpen }: { isOpen: boolean }) => (
    <div>{isOpen ? 'create-candidate-open' : 'create-candidate-closed'}</div>
  ),
}))

const renderAdminUsersPanel = () => {
  return renderWithProviders(<AdminUsersPanel />)
}

describe('AdminUsersPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    candidatesMock = []
  })

  it('отображает кнопку создания абитуриента', () => {
    renderAdminUsersPanel()

    expect(screen.getByRole('button', { name: 'Отправить приглашения' })).toBeInTheDocument()
  })

  it('отображает пустое состояние, если кандидатов нет', () => {
    renderAdminUsersPanel()

    expect(screen.getByText('Кандидаты не найдены')).toBeInTheDocument()
  })

  it('отображает список кандидатов', () => {
    candidatesMock = [candidateFixture]

    renderAdminUsersPanel()

    expect(screen.getByText('candidate@example.com')).toBeInTheDocument()
    expect(screen.queryByText('Кандидаты не найдены')).not.toBeInTheDocument()
  })

  it('открывает модалку создания абитуриента', async () => {
    const user = userEvent.setup()

    renderAdminUsersPanel()

    await user.click(screen.getByRole('button', { name: 'Отправить приглашения' }))

    expect(openCreateCandidate).toHaveBeenCalledTimes(1)
  })

  it('обновляет query-параметр статуса', async () => {
    const user = userEvent.setup()

    renderAdminUsersPanel()

    await user.click(screen.getByRole('button', { name: 'status-pass' }))

    expect(updateParams).toHaveBeenCalledWith({ status: 'PASS' })
  })

  it('обновляет query-параметры сортировки', async () => {
    const user = userEvent.setup()

    renderAdminUsersPanel()

    await user.click(screen.getByRole('button', { name: 'sort-score-desc' }))

    expect(updateParams).toHaveBeenCalledWith({
      sortBy: 'TOTAL_SCORE',
      sortDirection: 'DESC',
    })
  })

  it('удаляет query-параметры при отключении сортировки', async () => {
    const user = userEvent.setup()

    renderAdminUsersPanel()

    await user.click(screen.getByRole('button', { name: 'sort-none' }))

    expect(updateParams).toHaveBeenCalledWith({
      sortBy: undefined,
      sortDirection: undefined,
    })
  })

  it('обновляет query-параметры диапазона возраста', async () => {
    const user = userEvent.setup()

    renderAdminUsersPanel()

    await user.click(screen.getByRole('button', { name: 'age-18-25' }))

    expect(updateParams).toHaveBeenCalledWith({
      ageFrom: 18,
      ageTo: 25,
    })
  })
})
