import { Avatar, Flex, Text } from '@hh.ru/magritte-ui'

import type { Review } from '../types'

type Props = {
  review: Review
  disabled: boolean
}

export function ReviewAuthor({ review, disabled }: Props) {
  const firstName = review.reviewer.firstName?.trim() ?? ''
  const lastName = review.reviewer.lastName?.trim() ?? ''
  const displayName = [firstName, lastName].filter(Boolean).join(' ') || 'Администратор'
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'А'

  return (
    <Flex
      className={`review-editor__reviewer${disabled ? ' review-editor__reviewer--disabled' : ''}`}
      align="center"
      gap={12}
    >
      <Avatar
        mode="letters"
        style="color-8"
        letters={initials}
        size={80}
        aria-label={`Аватар ${displayName}`}
      />
      <Flex direction="column" gap={2}>
        <Text typography="label-2-regular" style="secondary">
          Последняя проверка
        </Text>
        <Text typography="label-1-regular">{displayName}</Text>
        <Text typography="label-2-regular" style="secondary">
          {formatReviewedAt(review.reviewedAt)}
        </Text>
      </Flex>
    </Flex>
  )
}

function formatReviewedAt(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Время проверки не указано'
  }

  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
