import { useParams } from 'react-router'
import { Box, Flex, Text } from '@hh.ru/magritte-ui'

import { TestRun } from '@features/profile-test-run'

import './TestRunPage.scss'

import { parsePositiveId } from '@/shared/types/ids'

export function TestRunPage() {
  const { testId } = useParams<{ testId: string }>()
  const parsedTestId = parsePositiveId(testId, 'Test')

  return (
    <Flex justify="center" className="screen-test-run">
      <Flex
        direction="column"
        gap={30}
        width="100%"
        maxWidth={1280}
        className="screen-test-run__container"
      >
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
