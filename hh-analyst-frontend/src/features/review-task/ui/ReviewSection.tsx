import type { ReactNode } from 'react'
import { Flex, Text } from '@hh.ru/magritte-ui'

type Props = {
  title: string
  icon?: ReactNode
  children: ReactNode
}

export function ReviewSection({ title, icon, children }: Props) {
  return (
    <Flex direction="column" gap={10}>
      <Flex align="center" gap={8}>
        {icon ? (
          <span className="review-editor__section-icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <Text typography="subtitle-1-semibold">{title}</Text>
      </Flex>
      {children}
    </Flex>
  )
}
