import { Flex, Text } from '@hh.ru/magritte-ui'
import { TrashOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { formatFileSize } from '../../lib/formatFileSize'
import type { TaskDetailFile } from '../../types'

import './TaskFileRow.scss'

type TaskFileRowProps = {
  file: TaskDetailFile
  isDeleting?: boolean
  onDelete?: (fileId: number) => void
}

export function TaskFileRow({ file, isDeleting, onDelete }: TaskFileRowProps) {
  return (
    <Flex justify="space-between" align="center" className="task-file-row">
      <a
        href={file.url}
        download={file.name}
        target="_blank"
        rel="noreferrer"
        className="task-file-row__download"
        aria-label={`Скачать файл ${file.name}`}
      >
        <Text typography="label-1-regular">{file.name}</Text>
      </a>
      <Flex align="center" gap={12}>
        <Text typography="label-2-regular" style="secondary">
          {formatFileSize(file.sizeBytes)}
        </Text>
        {onDelete ? (
          <button
            className="task-file-row__delete"
            onClick={() => {
              onDelete(file.id)
            }}
            disabled={isDeleting}
            aria-label={`Удалить файл ${file.name}`}
          >
            <TrashOutlinedSize24 initialColor="secondary" />
          </button>
        ) : null}
      </Flex>
    </Flex>
  )
}
