import { Flex, Text } from '@hh.ru/magritte-ui'
import { TrashOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { formatFileSize } from '../lib/formatFileSize'
import type { CvFile } from '../types'

type ResumeFileItemProps = {
  file: CvFile
  isDeleting: boolean
  onDelete: (fileId: number) => void
}

export function ResumeFileItem({ file, isDeleting, onDelete }: ResumeFileItemProps) {
  return (
    <Flex justify="space-between" align="center" className="resume-card__file">
      <a
        href={file.url}
        download={file.originalName}
        target="_blank"
        rel="noreferrer"
        className="resume-card__download"
        aria-label={`Скачать файл ${file.originalName}`}
      >
        <Text typography="label-1-regular">{file.originalName}</Text>
      </a>
      <Flex align="center" gap={12}>
        <Text typography="label-2-regular" style="secondary">
          {formatFileSize(file.sizeBytes)}
        </Text>
        <button
          className="resume-card__delete"
          onClick={() => {
            onDelete(file.id)
          }}
          disabled={isDeleting}
          aria-label={`Удалить файл ${file.originalName}`}
        >
          <TrashOutlinedSize24 initialColor="secondary" />
        </button>
      </Flex>
    </Flex>
  )
}
