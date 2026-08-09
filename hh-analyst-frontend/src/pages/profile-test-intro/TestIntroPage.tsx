import { useNavigate, useParams } from 'react-router'
import { Box, Flex, Link, Text } from '@hh.ru/magritte-ui'
import { ArrowLeftOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { TestIntro } from '@features/profile-test-intro'

import './TestIntroPage.scss'

import { parsePositiveId } from '@/shared/types/ids'

export function TestIntroPage() {
  const navigate = useNavigate()
  const { testId } = useParams<{ testId: string }>()
  const parsedTestId = parsePositiveId(testId, 'Test')

  const handleBackToTasks = () => {
    void navigate('/profile/tasks')
  }

  return (
    <Flex justify="center" className="screen-test-intro">
      <Flex
        direction="column"
        gap={30}
        width="100%"
        maxWidth={1280}
        className="screen-test-intro__container"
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
          <TestIntro key={parsedTestId} testId={parsedTestId} />
        ) : (
          <Text style="negative">Некорректный номер теста.</Text>
        )}

        <Box className="screen-test-intro__footer">
          <Text>© {new Date().getFullYear()} ООО «Хэдхантер»</Text>
        </Box>
      </Flex>
    </Flex>
  )
}
