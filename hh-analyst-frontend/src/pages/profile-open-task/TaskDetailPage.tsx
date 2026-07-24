import { useNavigate, useParams } from 'react-router'
import { Box, Flex, Link, Text } from '@hh.ru/magritte-ui'
import { ArrowLeftOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { TaskDetailCard } from '@features/profile-open-tasks'

import './TaskDetailPage.scss'

import { parsePositiveId } from '@/shared/types/ids'

export function TaskDetailPage() {
  const navigate = useNavigate()
  const { assignmentId } = useParams<{ assignmentId: string }>()
  const parsedAssignmentId = parsePositiveId(assignmentId, 'Assignment')

  const handleBackToTasks = () => {
    void navigate('/profile/tasks')
  }

  return (
    <Flex justify="center" className="screen-task-detail">
      <Flex
        direction="column"
        gap={30}
        width="100%"
        maxWidth={1280}
        className="screen-task-detail__container"
      >
        <Box>
          <Link
            Element="button"
            mode="secondary"
            style="neutral"
            iconLeft={<ArrowLeftOutlinedSize24 />}
            onClick={handleBackToTasks}
          >
            К заданиям
          </Link>
        </Box>

        {parsedAssignmentId ? (
          <TaskDetailCard key={parsedAssignmentId} assignmentId={parsedAssignmentId} />
        ) : (
          <Text style="negative">Некорректный номер задания.</Text>
        )}

        <Box className="screen-task-detail__footer">
          <Text>© {new Date().getFullYear()} ООО «Хэдхантер»</Text>
        </Box>
      </Flex>
    </Flex>
  )
}
