import { Button, Flex } from '@hh.ru/magritte-ui'
import { ArrowSquareOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import type { File } from '../types'

type Props = { file: File }

export function AnswerFileButton({ file }: Props) {
  return (
    <Flex className="review-editor__file-button">
      <Button
        Element="a"
        mode="secondary"
        size="small"
        href={file.url}
        target="_blank"
        rel="noreferrer"
        stretched
        icon={<ArrowSquareOutlinedSize24 initialColor="secondary" />}
      >
        {file.originalName}
      </Button>
    </Flex>
  )
}
