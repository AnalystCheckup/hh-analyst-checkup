import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Button, Flex, Loader, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import { useReview } from '../model/useReview'

import { CandidateReviewHeader } from './CandidateReviewHeader'
import { CompleteReviewDialog } from './CompleteReviewDialog'
import { ReviewEditor } from './ReviewEditor'
import { ReviewMessage } from './ReviewMessage'
import { ReviewsOfUser } from './ReviewsOfUser'

import './ReviewTask.scss'

import type { CandidateId } from '@/shared/types/ids'

type Props = { candidateId: CandidateId | null }

export function ReviewTask({ candidateId }: Props) {
  const navigate = useNavigate()
  const { isMobile } = useBreakpoint()
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false)
  const review = useReview(candidateId)

  if (candidateId === null) {
    return (
      <ReviewMessage
        title="Некорректная ссылка"
        text="Не удалось определить кандидата. Вернитесь к списку и откройте ответы ещё раз."
        action={
          <Button mode="secondary" onClick={() => void navigate('/admin-panel/users')}>
            К кандидатам
          </Button>
        }
      />
    )
  }
  if (review.isLoading) {
    return (
      <Flex className="review-task__state" align="center" justify="center">
        <Loader size={48} aria-label="Загрузка ответов кандидата" />
      </Flex>
    )
  }
  if (review.error) {
    return (
      <ReviewMessage
        title="Не удалось загрузить ответы"
        text={review.error}
        action={
          <Flex gap={8} wrap="wrap" justify="center">
            <Button mode="secondary" onClick={() => void review.loadCandidate()}>
              Повторить
            </Button>
            <Button mode="tertiary" onClick={() => void navigate('/admin-panel/users')}>
              К кандидатам
            </Button>
          </Flex>
        }
      />
    )
  }
  if (review.candidate === null) {
    return (
      <ReviewMessage
        title="Нет данных о кандидате"
        text="Попробуйте обновить страницу или вернитесь к списку кандидатов."
      />
    )
  }

  const reviewedCount = review.candidate.answers.filter((answer) => answer.review !== null).length
  const selectedAnswer = review.selectedAnswer

  return (
    <Flex className="review-task" px={!isMobile ? 32 : 16} py={!isMobile ? 32 : 20} width="100%">
      <Flex direction="column" gap={24} className="review-task__block" width="100%">
        <CandidateReviewHeader
          candidate={review.candidate}
          reviewedCount={reviewedCount}
          isReviewCompleted={review.isReviewCompleted}
          canCompleteReview={review.canCompleteReview}
          onSelectionResultChange={review.updateSelectionResult}
          onComplete={() => {
            setIsCompleteModalOpen(true)
          }}
          onBack={() => void navigate(-1)}
        />

        {review.completeError ? <Text style="negative">{review.completeError}</Text> : null}

        {review.candidate.answers.length === 0 ? (
          <ReviewMessage
            title="Ответов пока нет"
            text="Когда кандидат сдаст первое задание, оно появится здесь для проверки."
          />
        ) : (
          <div className="review-task__workspace">
            <ReviewsOfUser
              answers={review.candidate.answers}
              selectedAnswerId={selectedAnswer?.answerId ?? null}
              onSelect={review.selectAnswer}
            />
            {selectedAnswer ? (
              <ReviewEditor
                answer={selectedAnswer}
                score={review.form.score}
                comment={review.form.comment}
                formError={review.formError}
                saveError={review.saveError}
                isSaving={review.isSaving}
                isSaved={review.isSaved}
                readOnly={review.isReviewCompleted}
                aiReviewState={review.selectedAiReviewState}
                onScoreChange={(score) => {
                  review.updateForm({ score })
                }}
                onCommentChange={(comment) => {
                  review.updateForm({ comment })
                }}
                onSave={() => {
                  void review.saveReview()
                }}
                onRequestAiReview={() => {
                  void review.requestAiReview(selectedAnswer.answerId)
                }}
              />
            ) : (
              <ReviewMessage
                title="Выберите задание"
                text="Откройте ответ кандидата в списке слева."
                compact
              />
            )}
          </div>
        )}
      </Flex>

      <CompleteReviewDialog
        isOpen={isCompleteModalOpen}
        isSubmitting={review.isCompleting}
        error={review.completeError}
        onClose={() => {
          setIsCompleteModalOpen(false)
        }}
        onConfirm={review.completeCandidateReview}
      />
    </Flex>
  )
}
