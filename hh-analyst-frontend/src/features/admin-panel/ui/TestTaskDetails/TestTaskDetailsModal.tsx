import { Flex, Text } from '@hh.ru/magritte-ui'

import { useTestTaskDetails } from '../../model/useTestTaskDetails'
import type { DetailedTestTask, TestTask } from '../../types'

import { TestTaskDetailsView } from './TestTaskDetailsView'
import { TestTaskDraftModal } from './TestTaskDraftModal'
import { TestTaskModalLayout } from './TestTaskModalLayout'

type TestTaskDetailsModalProps = {
  isOpen: boolean
  task: TestTask
  onTaskUpdated: (task: DetailedTestTask) => void
  onClose: () => void
}

export function TestTaskDetailsModal({
  isOpen,
  task,
  onTaskUpdated,
  onClose,
}: TestTaskDetailsModalProps) {
  const details = useTestTaskDetails(task)
  const displayedTask = details.detailedTask ?? task

  if (details.detailedTask?.status === 'DRAFT') {
    return (
      <TestTaskDraftModal
        isOpen={isOpen}
        task={details.detailedTask}
        onTaskUpdated={onTaskUpdated}
        onClose={onClose}
      />
    )
  }

  const content = (
    <Flex direction="column" gap={16}>
      {details.isLoading ? <Text>Загружаем тестовое задание...</Text> : null}

      {!details.isLoading && details.error ? (
        <Flex direction="column" gap={8}>
          <Text typography="subtitle-1-semibold" color="negative">
            Не получилось открыть задание
          </Text>
          <Text color="secondary">{details.error}</Text>
        </Flex>
      ) : null}

      {!details.isLoading && details.detailedTask ? (
        <TestTaskDetailsView task={details.detailedTask} />
      ) : null}
    </Flex>
  )

  return (
    <TestTaskModalLayout isOpen={isOpen} task={displayedTask} onClose={onClose}>
      {content}
    </TestTaskModalLayout>
  )
}
