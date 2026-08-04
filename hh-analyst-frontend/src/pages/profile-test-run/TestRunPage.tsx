import { useNavigate, useParams } from 'react-router'
import { Box, Flex, Link, Text } from '@hh.ru/magritte-ui'
import { ArrowLeftOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { TestRun } from '@features/profile-test-run'

import './TestRunPage.scss'

import { parsePositiveId } from '@/shared/types/ids'

export function TestRunPage() {
  const navigate = useNavigate()
  const { testId } = useParams<{ testId: string }>()
  const parsedTestId = parsePositiveId(testId, 'Test')

  const handleBackToTasks = () => {
    void navigate('/profile/tasks')
  }

  return (
    <Flex justify="center" className="screen-test-run">
      <Flex
        direction="column"
        gap={30}
        width="100%"
        maxWidth={1280}
        className="screen-test-run__container"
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

        {parsedTestId ? (
          <TestRun key={parsedTestId} testId={parsedTestId} />
        ) : (
          <Text style="negative">Некорректный номер теста.</Text>
        )}

        <Box className="screen-test-run__footer">
          <Text>© {new Date().getFullYear()} ООО «Хэдхантер»</Text>
        </Box>
      </Flex>
    </Flex>
  )
}
