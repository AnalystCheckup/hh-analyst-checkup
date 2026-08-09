import userEvent from '@testing-library/user-event'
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
  middleName: 'Сергеевна',
  age: 23,
  university: 'МГУ',
  cvFiles: [
    {
      id: toId(301, 'File'),
      originalName: 'resume.pdf',
      contentType: 'application/pdf',
      sizeBytes: 2048,
      uploadedAt: '2026-07-09T11:00:00Z',
      url: '/files/resume.pdf',
    },
    {
      id: toId(302, 'File'),
      originalName: 'portfolio.pdf',
      contentType: 'application/pdf',
      sizeBytes: 60_092,
      uploadedAt: '2026-07-09T12:00:00Z',
      url: '/files/portfolio.pdf',
    },
  ],
  cvLoadFailed: false,
  selectionResult: 'PENDING',
  answers: [textAnswer, { ...textAnswer, answerId: toId(103, 'Answer'), review: null }],
}

describe('CandidateReviewHeader', () => {
  it('показывает данные кандидата и раскрывает список резюме для скачивания', async () => {
    const user = userEvent.setup()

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
    expect(screen.getByText('Петрова Анна Сергеевна')).toBeInTheDocument()
    expect(screen.getByText('Возраст: 23')).toBeInTheDocument()
    expect(screen.getByText('ВУЗ: МГУ')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Показать резюме' }))
    expect(screen.getByRole('link', { name: 'Скачать резюме resume.pdf' })).toHaveAttribute(
      'href',
      '/files/resume.pdf',
    )
    expect(screen.getByRole('link', { name: 'Скачать резюме portfolio.pdf' })).toHaveAttribute(
      'href',
      '/files/portfolio.pdf',
    )
    expect(screen.getByText('2.0 КБ')).toBeInTheDocument()
    expect(screen.getByText('59 КБ')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Завершить ревью' })).toBeDisabled()
  })

  it('показывает понятные заглушки для необязательных данных', () => {
    renderWithProviders(
      <CandidateReviewHeader
        candidate={{
          ...candidate,
          age: null,
          university: null,
          cvFiles: [],
        }}
        reviewedCount={1}
        isReviewCompleted={false}
        canCompleteReview={false}
        onSelectionResultChange={vi.fn()}
        onComplete={vi.fn()}
        onBack={vi.fn()}
      />,
    )

    expect(screen.getByText('Возраст: не указан')).toBeInTheDocument()
    expect(screen.getByText('ВУЗ: не указан')).toBeInTheDocument()
    expect(screen.getByText('Резюме не загружено')).toBeInTheDocument()
  })
})
