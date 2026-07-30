import { Flex, Text } from '@hh.ru/magritte-ui'

import type { TaskMaterialFile } from '../../types'

import { FileItem } from '@/shared/ui/FileItem'

type TaskMaterialsListProps = {
  files: TaskMaterialFile[]
}

export function TaskMaterialsList({ files }: TaskMaterialsListProps) {
  if (files.length === 0) {
    return null
  }

  return (
    <Flex direction="column" gap={8}>
      <Text typography="title-4-semibold" style="secondary">
        Файлы задания
      </Text>

      <Flex direction="column">
        {files.map((file) => (
          <FileItem
            key={file.id}
            file={{ name: file.originalName, sizeBytes: file.sizeBytes, url: file.url }}
          />
        ))}
      </Flex>
    </Flex>
  )
}
