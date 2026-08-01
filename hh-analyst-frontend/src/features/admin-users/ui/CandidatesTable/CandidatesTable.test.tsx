import type * as MagritteUI from '@hh.ru/magritte-ui'
import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import { candidatesFixture } from '../../testing/fixtures'

import { CandidatesTable } from './CandidatesTable'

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
  CandidateSelectionResult: () => <div>selection-result</div>,
}))

describe('CandidatesTable', () => {
  it('отображает кандидатов', () => {
    renderWithProviders(
      <CandidatesTable
        candidates={candidatesFixture}
        onCandidateDisable={vi.fn()}
        onSelectionResultChange={vi.fn()}
      />,
    )

    expect(screen.getByText('Иванов Иван Иванович')).toBeInTheDocument()
    expect(screen.getByText('candidate@example.com')).toBeInTheDocument()
    expect(screen.getByText('Петров Петр')).toBeInTheDocument()
    expect(screen.getByText('candidate2@example.com')).toBeInTheDocument()
  })
})
