import type * as MagritteUI from '@hh.ru/magritte-ui'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen, waitFor } from '@tests/render'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { candidateFixture } from '../../testing/fixtures'
import type { Candidate } from '../../types'

import { AdminUsersPanel } from './AdminUsersPanel'

import { FIRST_PAGE } from '@/shared/lib/pagination/constants'
import { toId } from '@/shared/types/ids'

const { scrollToTopMock } = vi.hoisted(() => ({
  scrollToTopMock: vi.fn(),
}))
const closeModal = vi.fn()
const openCreateCandidate = vi.fn()
const handleAdminsCreated = vi.fn()
const handleCandidateDisable = vi.fn()
const handleCandidatesCreated = vi.fn()
const handleSelectionResultChange = vi.fn()
const updateParams = vi.fn()

let candidatesMock: Candidate[] = []
let pageMock = 1

vi.mock('@/shared/lib/scrollToTop', () => ({
  scrollToTop: scrollToTopMock,
}))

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
    handleCandidateDisable,
    handleCandidatesCreated,
    handleSelectionResultChange,
  }),
}))

vi.mock('../../model/useCandidatesFilters', () => ({
  useCandidatesSearchParams: () => ({
    status: undefined,
    sortBy: undefined,
    sortDirection: 'ASC',
    page: pageMock,
    updateParams,
  }),
}))

vi.mock('../CandidateFilters/CandidateFilters', () => ({
  CandidatesFilters: ({
    onStatusChange,
    onSortChange,
  }: {
    onStatusChange: (status: 'PENDING' | 'PASS' | 'REJECT' | undefined) => void
    onSortChange: (
      sortBy: 'FULL_NAME' | 'TOTAL_SCORE' | 'UNIVERSITY' | undefined,
      sortDirection: 'ASC' | 'DESC',
    ) => void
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
    pageMock = 1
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

    expect(updateParams).toHaveBeenCalledWith({ status: 'PASS', page: 1 })
  })

  it('обновляет query-параметры сортировки', async () => {
    const user = userEvent.setup()

    renderAdminUsersPanel()

    await user.click(screen.getByRole('button', { name: 'sort-score-desc' }))

    expect(updateParams).toHaveBeenCalledWith({
      sortBy: 'TOTAL_SCORE',
      sortDirection: 'DESC',
      page: 1,
    })
  })

  it('удаляет query-параметры при отключении сортировки', async () => {
    const user = userEvent.setup()

    renderAdminUsersPanel()

    await user.click(screen.getByRole('button', { name: 'sort-none' }))

    expect(updateParams).toHaveBeenCalledWith({
      sortBy: undefined,
      sortDirection: undefined,
      page: 1,
    })
  })

  it('обновляет query-параметр страницы при переходе вперед', async () => {
    const user = userEvent.setup()

    candidatesMock = Array.from({ length: 11 }, (_, index) => ({
      ...candidateFixture,
      userId: toId(index + 1, 'Candidate'),
      email: `candidate-${String(index + 1)}@example.com`,
    }))

    renderAdminUsersPanel()

    expect(screen.getByText('candidate-1@example.com')).toBeInTheDocument()
    expect(screen.queryByText('candidate-11@example.com')).not.toBeInTheDocument()

    const [nextPageButton] = screen.getAllByRole('button', {
      name: 'Следующая страница',
    })

    if (nextPageButton === undefined) {
      return
    }

    await user.click(nextPageButton)

    expect(updateParams).toHaveBeenCalledWith({ page: 2 })
  })

  it('обновляет статус и сбрасывает страницу', async () => {
    const user = userEvent.setup()

    renderAdminUsersPanel()

    await user.click(screen.getByRole('button', { name: 'status-pass' }))

    expect(updateParams).toHaveBeenCalledWith({
      status: 'PASS',
      page: FIRST_PAGE,
    })
  })

  it('обновляет сортировку и сбрасывает страницу', async () => {
    const user = userEvent.setup()

    renderAdminUsersPanel()

    await user.click(screen.getByRole('button', { name: 'sort-score-desc' }))

    expect(updateParams).toHaveBeenCalledWith({
      sortBy: 'TOTAL_SCORE',
      sortDirection: 'DESC',
      page: FIRST_PAGE,
    })
  })

  it('скроллит наверх после отрисовки новой страницы', async () => {
    const user = userEvent.setup()

    candidatesMock = Array.from({ length: 11 }, (_, index) => ({
      ...candidateFixture,
      userId: toId(index + 1, 'Candidate'),
      email: `candidate-${String(index + 1)}@example.com`,
    }))

    const { rerender } = renderAdminUsersPanel()

    const [nextPageButton] = screen.getAllByRole('button', {
      name: 'Следующая страница',
    })

    if (nextPageButton === undefined) {
      return
    }

    await user.click(nextPageButton)

    expect(scrollToTopMock).not.toHaveBeenCalled()

    pageMock = 2
    rerender(<AdminUsersPanel />)

    await waitFor(() => {
      expect(scrollToTopMock).toHaveBeenCalledTimes(1)
    })
  })

  it('показывает кандидатов из страницы query-параметра', () => {
    pageMock = 2
    candidatesMock = Array.from({ length: 11 }, (_, index) => ({
      ...candidateFixture,
      userId: toId(index + 1, 'Candidate'),
      email: `candidate-${String(index + 1)}@example.com`,
    }))

    renderAdminUsersPanel()

    expect(screen.queryByText('candidate-1@example.com')).not.toBeInTheDocument()
    expect(screen.getByText('candidate-11@example.com')).toBeInTheDocument()
  })
})
