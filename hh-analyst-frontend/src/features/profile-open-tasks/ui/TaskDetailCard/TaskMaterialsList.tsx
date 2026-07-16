import { Flex, Text } from '@hh.ru/magritte-ui'

import type { TaskDetailFile } from '../../types'

import { TaskFileRow } from './TaskFileRow'

type TaskMaterialsListProps = {
  files: TaskDetailFile[]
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
          <TaskFileRow key={file.id} file={file} />
        ))}
      </Flex>
    </Flex>
  )
}
