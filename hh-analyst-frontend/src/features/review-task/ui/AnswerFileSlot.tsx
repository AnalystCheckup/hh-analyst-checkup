import { Card, Flex, Text } from '@hh.ru/magritte-ui'

import type { File } from '../types'

import { AnswerFileButton } from './AnswerFileButton'

type Props = {
  title: string
  emptyText: string
  files: File[]
}

export function AnswerFileSlot({ title, emptyText, files }: Props) {
  return (
    <Card
      Element="div"
      padding={12}
      borderRadius={12}
      style="secondary"
      borderWidth="none"
      stretched
      className="review-editor__file-card"
    >
      <Flex direction="column" gap={10} className="review-editor__file-slot">
        <Flex align="center" gap={8}>
          <Text typography="label-1-regular">{title}</Text>
        </Flex>
        {files.length > 0 ? (
          <Flex direction="column" gap={8}>
            {files.map((file) => (
              <AnswerFileButton key={file.id} file={file} />
            ))}
          </Flex>
        ) : (
          <Flex className="review-editor__file-empty">
            <Text typography="label-2-regular" style="secondary">
              {emptyText}
            </Text>
          </Flex>
        )}
      </Flex>
    </Card>
  )
}
