import { Avatar, Button, Flex, Tag, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import { getCandidatePresentation } from '../lib/candidatePresentation'
import type { ReviewCandidate } from '../types'

type Props = {
  candidate: ReviewCandidate
  reviewedCount: number
  isReviewCompleted: boolean
  canCompleteReview: boolean
  onComplete: () => void
  onBack: () => void
}

export function CandidateReviewHeader({
  candidate,
  reviewedCount,
  isReviewCompleted,
  canCompleteReview,
  onComplete,
  onBack,
}: Props) {
  const { isMobile } = useBreakpoint()
  const { displayName, initials } = getCandidatePresentation({
    firstName: candidate.firstName,
    lastName: candidate.lastName,
    email: candidate.email,
    fallback: `Кандидат #${candidate.candidateId.toString()}`,
  })

  return (
    <Flex align="center" gap={16} justify="space-between" wrap="wrap">
      <Flex gap={14} align="center" className="review-task__candidate">
        <Avatar
          style="color-8"
          mode={initials === '' ? 'placeholder' : 'letters'}
          letters={initials}
          size={isMobile ? 80 : 96}
          aria-label="Аватар кандидата"
        />
        <Flex direction="column" gap={4}>
          <Text typography={isMobile ? 'title-4-semibold' : 'title-3-semibold'}>{displayName}</Text>
          {candidate.email && candidate.email !== displayName ? (
            <Text style="primary">{candidate.email}</Text>
          ) : null}
          <Flex gap={8} wrap="wrap" className="review-task__stats">
            <Tag size="medium" style="neutral">
              Ответов: {candidate.answers.length}
            </Tag>
            {reviewedCount > 0 ? (
              <Tag size="medium" style="positive">
                Проверено: {reviewedCount}
              </Tag>
            ) : null}
            {isReviewCompleted ? (
              <Tag
                size="medium"
                style={candidate.selectionResult === 'PASS' ? 'positive' : 'negative'}
              >
                Ревью завершено · {candidate.selectionResult === 'PASS' ? 'Прошел' : 'Отклонен'}
              </Tag>
            ) : null}
          </Flex>
        </Flex>
      </Flex>

      <Flex gap={8} wrap="wrap" justify={!isMobile ? 'flex-end' : 'flex-start'}>
        {!isReviewCompleted ? (
          <Button
            mode="primary"
            style="accent"
            size="small"
            disabled={!canCompleteReview}
            onClick={onComplete}
            aria-label="Завершить ревью кандидата"
          >
            Завершить ревью
          </Button>
        ) : null}
        <Button
          mode="secondary"
          size="small"
          onClick={onBack}
          aria-label="Вернуться к списку кандидатов"
        >
          Назад к кандидатам
        </Button>
      </Flex>
    </Flex>
  )
}
