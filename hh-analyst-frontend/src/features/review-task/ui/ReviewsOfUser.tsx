import type { KeyboardEvent } from 'react'
import { Card, Flex, Tag, Text } from '@hh.ru/magritte-ui'

import type { Answer } from '../types'

import type { AnswerId } from '@/shared/types/ids'

type Props = {
  answers: Answer[]
  selectedAnswerId: AnswerId | null
  onSelect: (answerId: AnswerId) => void
}

export function ReviewsOfUser({ answers, selectedAnswerId, onSelect }: Props) {
  return (
    <Flex className="reviews-list">
      <Card
        Element="div"
        padding={16}
        borderRadius={16}
        borderWidth="default"
        borderStyle="phantom"
        style="primary"
        aria-label="Решённые задания"
        stretched
      >
        <Flex direction="column" gap={10}>
          <Flex align="center" justify="space-between" gap={8}>
            <Text typography="title-4-semibold">Задания</Text>
          </Flex>
          {answers.map((answer, index) => (
            <Card
              key={answer.answerId}
              Element="div"
              padding={12}
              borderRadius={12}
              style="secondary"
              borderWidth={answer.answerId === selectedAnswerId ? 'selected' : 'none'}
              borderStyle="accent"
              pressEnabled
              role="button"
              tabIndex={0}
              onClick={() => {
                onSelect(answer.answerId)
              }}
              onKeyDown={(event: KeyboardEvent<HTMLElement>) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  onSelect(answer.answerId)
                }
              }}
            >
              <Flex direction="column" gap={6}>
                <Flex direction="column" align="flex-start" gap={8}>
                  <Flex className="reviews-list__status">
                    <Tag size="medium" style={answer.review ? 'positive' : 'warning'}>
                      {answer.review
                        ? `${answer.review.score.toString()}/${answer.maxScore.toString()}`
                        : 'Не проверено'}
                    </Tag>
                  </Flex>
                  <Text typography="label-1-regular" className="reviews-list__title">
                    {index + 1}. {answer.taskTitle.trim() || 'Задание без названия'}
                  </Text>
                </Flex>
                <Flex align="center">
                  <Text typography="label-2-regular" style="primary">
                    {formatSubmittedAt(answer.submittedAt)}
                  </Text>
                </Flex>
              </Flex>
            </Card>
          ))}
        </Flex>
      </Card>
    </Flex>
  )
}

function formatSubmittedAt(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Дата сдачи не указана'
  }

  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
