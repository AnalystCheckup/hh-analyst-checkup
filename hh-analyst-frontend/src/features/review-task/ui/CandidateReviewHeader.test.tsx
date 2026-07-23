import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import { textAnswer } from '../testing/fixtures'
import type { ReviewCandidate } from '../types'

import { CandidateReviewHeader } from './CandidateReviewHeader'

import { toId } from '@/shared/types/ids'

const candidate: ReviewCandidate = {
  candidateId: toId(21, 'Candidate'),
  email: 'anna@example.com',
  firstName: 'Анна',
  lastName: 'Петрова',
  selectionResult: 'PENDING',
  answers: [textAnswer, { ...textAnswer, answerId: toId(103, 'Answer'), review: null }],
}

describe('CandidateReviewHeader', () => {
  it('показывает статус кандидата, прогресс проверки и кнопку завершения', () => {
    renderWithProviders(
      <CandidateReviewHeader
        candidate={candidate}
        reviewedCount={1}
        isReviewCompleted={false}
        canCompleteReview={false}
        onSelectionResultChange={vi.fn()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    )

    expect(screen.getByRole('button', { name: 'На рассмотрении' })).toBeInTheDocument()
    expect(
      screen.getByRole('progressbar', { name: 'Прогресс проверки ответов' }),
    ).toBeInTheDocument()
    expect(screen.getByText('1 из 2 проверено')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Завершить ревью' })).toBeDisabled()
  })
})
