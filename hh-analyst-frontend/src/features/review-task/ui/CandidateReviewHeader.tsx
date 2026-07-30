import {
  Avatar,
  Box,
  Button,
  Flex,
  Link,
  ProgressBar,
  Text,
  useBreakpoint,
} from '@hh.ru/magritte-ui'
import { ArrowLeftOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { getCandidatePresentation } from '../lib/candidatePresentation'
import type { ReviewCandidate } from '../types'

import { CandidateResumeMenu } from './CandidateResumeMenu'

import { CandidateSelectionResult } from '@/features/admin-users'
import type { SelectionResult } from '@/shared/types/selectionResult'

type Props = {
  candidate: ReviewCandidate
  reviewedCount: number
  isReviewCompleted: boolean
  canCompleteReview: boolean
  onSelectionResultChange: (selectionResult: SelectionResult) => void
  onComplete: () => void
  onBack: () => void
}

export function CandidateReviewHeader({
  candidate,
  reviewedCount,
  isReviewCompleted,
  canCompleteReview,
  onSelectionResultChange,
  onComplete,
  onBack,
}: Props) {
  const { isMobile } = useBreakpoint()
  const answersCount = candidate.answers.length
  const { displayName, initials } = getCandidatePresentation({
    firstName: candidate.firstName,
    lastName: candidate.lastName,
    middleName: candidate.middleName,
    email: candidate.email,
    fallback: `Кандидат #${candidate.candidateId.toString()}`,
  })
  const trimmedUniversity = candidate.university?.trim()
  const university =
    trimmedUniversity !== undefined && trimmedUniversity.length > 0
      ? trimmedUniversity
      : 'не указан'

  return (
    <Flex align="flex-start" gap={16} justify="space-between" wrap="wrap">
      <Flex gap={14} align="center" className="review-task__candidate">
        <Avatar
          style="color-8"
          mode={initials === '' ? 'placeholder' : 'letters'}
          letters={initials}
          size={isMobile ? 80 : 96}
          aria-label="Аватар кандидата"
        />
        <Flex direction="column" gap={4} className="review-task__candidate-content">
          <Flex gap={8} align="center" wrap="wrap" className="review-task__candidate-heading">
            <Text typography={isMobile ? 'title-4-semibold' : 'title-3-semibold'}>
              {displayName}
            </Text>
            {candidate.cvLoadFailed || candidate.cvFiles.length === 0 ? (
              <Text typography="label-2-regular" style="secondary">
                {candidate.cvLoadFailed ? 'Резюме временно недоступно' : 'Резюме не загружено'}
              </Text>
            ) : null}
            {!candidate.cvLoadFailed && candidate.cvFiles.length > 0 ? (
              <CandidateResumeMenu files={candidate.cvFiles} />
            ) : null}
          </Flex>
          {candidate.email && candidate.email !== displayName ? (
            <div className="review-task__candidate-email">
              <Text style="primary">{candidate.email}</Text>
            </div>
          ) : null}
          <Flex gap={12} align="center" wrap="wrap" className="review-task__candidate-details">
            <Text typography="label-2-regular" style="secondary">
              Возраст: {candidate.age ?? 'не указан'}
            </Text>
            <Text typography="label-2-regular" style="secondary">
              Вуз: {university}
            </Text>
          </Flex>
          <Flex gap={8} align="center" wrap="wrap" className="review-task__progress">
            <Box width={160}>
              <ProgressBar
                progress={reviewedCount}
                max={Math.max(answersCount, 1)}
                style="accent"
                aria-label="Прогресс проверки ответов"
              />
            </Box>
            <Text typography="label-2-regular" noWrap>
              {reviewedCount} из {answersCount} проверено
            </Text>
          </Flex>
        </Flex>
      </Flex>

      <Flex
        direction="column"
        gap={12}
        align={!isMobile ? 'flex-end' : 'flex-start'}
        className="review-task__controls"
      >
        <Link
          Element="button"
          mode="secondary"
          style="neutral"
          iconLeft={<ArrowLeftOutlinedSize24 />}
          onClick={onBack}
        >
          Назад к кандидатам
        </Link>
        <Flex
          gap={8}
          align={isMobile ? 'stretch' : 'center'}
          direction={isMobile ? 'column' : 'row'}
          wrap="wrap"
          className="review-task__actions"
        >
          <CandidateSelectionResult
            userId={candidate.candidateId}
            selectionResult={candidate.selectionResult}
            onChange={onSelectionResultChange}
          />
          <Button
            mode="primary"
            style="accent"
            size="medium"
            stretched={isMobile}
            disabled={!canCompleteReview || isReviewCompleted}
            onClick={onComplete}
            aria-label="Завершить ревью кандидата"
          >
            Завершить ревью
          </Button>
        </Flex>
      </Flex>
    </Flex>
  )
}
