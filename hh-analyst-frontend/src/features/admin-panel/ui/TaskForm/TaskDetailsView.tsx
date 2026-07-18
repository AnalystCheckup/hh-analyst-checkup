import ReactMarkdown from 'react-markdown'
import { Flex, Tag, Text } from '@hh.ru/magritte-ui'

import type { DetailedTask, FileResponse } from '../../types'

import './TaskDetailsView.scss'

import { FileItem } from '@/shared/ui/FileItem'

type TaskDetailsViewProps = {
  task: DetailedTask
  files: FileResponse[]
  isFilesLoading: boolean
  filesError: string | null
}

export function TaskDetailsView({ task, files, isFilesLoading, filesError }: TaskDetailsViewProps) {
  return (
    <Flex direction="column" gap={24} className="task-details-view">
      <Flex direction="column" gap={12}>
        <Text typography="title-5-semibold">{task.title}</Text>
      </Flex>

      <Flex direction="column" gap={12}>
        <Text typography="subtitle-2-semibold">Условие задания</Text>
        <div className="task-details-view__text" aria-label="Текст условия задания">
          <Text>{task.conditionText}</Text>
        </div>
      </Flex>

      <Flex direction="column" gap={12}>
        <Text typography="subtitle-2-semibold">Файлы задания</Text>

        {isFilesLoading && (
          <Text color="secondary" typography="label-2-regular">
            Загружаем файлы...
          </Text>
        )}

        {!isFilesLoading && filesError && (
          <Text color="negative" typography="label-2-regular">
            {filesError}
          </Text>
        )}

        {!isFilesLoading && !filesError && files.length === 0 && (
          <Text color="secondary" typography="label-2-regular">
            К заданию не прикреплены файлы.
          </Text>
        )}

        {!isFilesLoading && !filesError && files.length > 0 && (
          <Flex direction="column" gap={0} className="file-list">
            {files.map((file) => (
              <FileItem
                key={file.id}
                file={{ name: file.originalName, sizeBytes: file.sizeBytes, url: file.url }}
              />
            ))}
          </Flex>
        )}
      </Flex>

      <Flex direction="column" gap={8}>
        <Flex align="center" gap={8} wrap="wrap">
          <Text typography="subtitle-2-semibold">Схема оценки</Text>
          <Tag size="medium" style="neutral">
            Макс. {task.maxScore} баллов
          </Tag>
        </Flex>
        <div className="task-details-view__markdown">
          <ReactMarkdown>{task.markingScheme}</ReactMarkdown>
        </div>
      </Flex>
    </Flex>
  )
}
