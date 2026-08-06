import { Button, Flex, Text } from '@hh.ru/magritte-ui'
import {
  ArrowDownLineOutlinedSize24,
  DocumentOutlinedSize24,
  TrashOutlinedSize24,
} from '@hh.ru/magritte-ui/icon'

import './FileItem.scss'

import { formatFileSize } from '@/shared/lib/files'
import type { DisplayFile } from '@/shared/types/file'

type FileItemProps = {
  file: DisplayFile
  isDeleting?: boolean
  onDelete?: () => void
  deleteVerb?: 'Удалить' | 'Убрать'
}

function FileContent({ file }: { file: DisplayFile }) {
  return (
    <Flex align="center" gap={10} className="file-item__content">
      <span className="file-item__icon" aria-hidden="true">
        <DocumentOutlinedSize24 initialColor="secondary" />
      </span>
      <Flex direction="column" gap={4} className="file-item__body">
        <Text typography="label-1-regular" className="file-item__name">
          {file.name}
        </Text>
        {file.sizeBytes !== undefined ? (
          <Text style="secondary" typography="label-2-regular">
            {formatFileSize(file.sizeBytes)}
          </Text>
        ) : null}
      </Flex>
    </Flex>
  )
}

export function FileItem({
  file,
  isDeleting = false,
  onDelete,
  deleteVerb = 'Удалить',
}: FileItemProps) {
  return (
    <Flex align="center" justify="space-between" gap={12} className="file-item" width="100%">
      {file.url ? (
        <a
          href={file.url}
          download={file.name}
          target="_blank"
          rel="noreferrer"
          className="file-item__link"
          aria-label={`Скачать файл ${file.name}`}
        >
          <Flex align="center" justify="space-between" gap={12}>
            <FileContent file={file} />
            <ArrowDownLineOutlinedSize24 initialColor="secondary" />
          </Flex>
        </a>
      ) : (
        <FileContent file={file} />
      )}

      {onDelete ? (
        <Button
          mode="tertiary"
          style="neutral"
          aria-label={`${deleteVerb} файл ${file.name}`}
          icon={<TrashOutlinedSize24 initialColor="secondary" />}
          disabled={isDeleting}
          loading={isDeleting}
          onClick={onDelete}
          className="file-item__delete"
        >
          <span className="file-item__delete-text">
            {deleteVerb} файл {file.name}
          </span>
        </Button>
      ) : null}
    </Flex>
  )
}
