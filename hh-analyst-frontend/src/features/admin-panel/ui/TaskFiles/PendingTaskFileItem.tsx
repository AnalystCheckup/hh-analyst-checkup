import { Button, Flex, Text } from '@hh.ru/magritte-ui'
import { DocumentOutlinedSize24, TrashOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { formatFileSize } from '../../model/fileFormat'

import './TaskFiles.scss'

type PendingTaskFileItemProps = {
  file: File
  onDelete: (file: File) => void
}

export function PendingTaskFileItem({ file, onDelete }: PendingTaskFileItemProps) {
  return (
    <Flex align="center" justify="space-between" gap={12} className="task-file-item">
      <Flex align="center" gap={10} className="task-file-item__content">
        <span className="task-file-item__icon" aria-hidden="true">
          <DocumentOutlinedSize24 initialColor="secondary" />
        </span>
        <Flex direction="column" gap={4} className="task-file-item__body">
          <Text typography="label-1-regular" className="task-file-item__name">
            {file.name}
          </Text>
          <Text style="secondary" typography="label-2-regular">
            {formatFileSize(file.size)}
          </Text>
        </Flex>
      </Flex>

      <Button
        mode="tertiary"
        style="neutral"
        aria-label={`Удалить файл ${file.name}`}
        icon={<TrashOutlinedSize24 initialColor="secondary" />}
        className="task-file-item__delete"
        onClick={() => {
          onDelete(file)
        }}
      >
        <span className="task-file-item__delete-text">Удалить файл {file.name}</span>
      </Button>
    </Flex>
  )
}
