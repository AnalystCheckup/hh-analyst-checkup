import { Button, Flex, Text } from '@hh.ru/magritte-ui'
import {
  ArrowDownLineOutlinedSize24,
  DocumentOutlinedSize24,
  TrashOutlinedSize24,
} from '@hh.ru/magritte-ui/icon'

import { formatFileSize } from '../../model/fileFormat'
import type { FileResponse } from '../../types'

import './TaskFiles.scss'

type TaskFileItemProps = {
  file: FileResponse
  isDeleting?: boolean | undefined
  onDelete?: ((fileId: number) => void) | undefined
}

export function TaskFileItem({ file, isDeleting = false, onDelete }: TaskFileItemProps) {
  return (
    <Flex align="center" justify="space-between" gap={12} className="task-file-item">
      <a
        href={file.url}
        target="_blank"
        rel="noreferrer"
        className="task-file-item__link"
        aria-label={`Скачать файл ${file.originalName}`}
      >
        <Flex align="center" justify="space-between" gap={12}>
          <Flex align="center" gap={10} className="task-file-item__content">
            <span className="task-file-item__icon" aria-hidden="true">
              <DocumentOutlinedSize24 initialColor="secondary" />
            </span>
            <Flex direction="column" gap={4} className="task-file-item__body">
              <Text typography="label-1-regular" className="task-file-item__name">
                {file.originalName}
              </Text>
              <Text style="secondary" typography="label-2-regular">
                {formatFileSize(file.sizeBytes)}
              </Text>
            </Flex>
          </Flex>

          <ArrowDownLineOutlinedSize24 initialColor="secondary" />
        </Flex>
      </a>

      {onDelete && (
        <Button
          mode="tertiary"
          style="neutral"
          aria-label={`Удалить файл ${file.originalName}`}
          icon={<TrashOutlinedSize24 initialColor="secondary" />}
          disabled={isDeleting}
          loading={isDeleting}
          onClick={() => {
            onDelete(file.id)
          }}
          className="task-file-item__delete"
        >
          <span className="task-file-item__delete-text">Удалить файл {file.originalName}</span>
        </Button>
      )}
    </Flex>
  )
}
