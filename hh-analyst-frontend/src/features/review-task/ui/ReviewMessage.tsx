import type { ReactNode } from 'react'
import { Card, Flex, Text } from '@hh.ru/magritte-ui'

type Props = {
  title: string
  text: string
  action?: ReactNode
  compact?: boolean
}

export function ReviewMessage({ title, text, action, compact = false }: Props) {
  return (
    <Flex
      className={`review-task__state${compact ? ' review-task__state--compact' : ''}`}
      width="100%"
    >
      <Card
        Element="div"
        padding={24}
        borderRadius={16}
        borderWidth="none"
        style="secondary"
        stretched
      >
        <Flex direction="column" gap={10} align="center" justify="center">
          <Text typography="title-4-semibold">{title}</Text>
          <Text style="primary">{text}</Text>
          {action ? <div className="review-task__state-action">{action}</div> : null}
        </Flex>
      </Card>
    </Flex>
  )
}
