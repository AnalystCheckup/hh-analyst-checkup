import { useNavigate } from 'react-router'
import { Box, Flex, Link, Text } from '@hh.ru/magritte-ui'
import { ArrowLeftOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { TasksBoard } from '@features/profile-tasks'

import './TaskPage.scss'

export function TasksPage() {
  const navigate = useNavigate()

  const handleBackToProfile = () => {
    void navigate('/profile')
  }

  return (
    <Flex justify="center" className="screen-tasks">
      <Flex
        direction="column"
        gap={30}
        width="100%"
        maxWidth={1280}
        className="screen-tasks__container"
      >
        <Box>
          <Link
            Element="button"
            mode="secondary"
            style="neutral"
            iconLeft={<ArrowLeftOutlinedSize24 />}
            onClick={handleBackToProfile}
          >
            В личный кабинет
          </Link>
        </Box>

        <TasksBoard />

        <Box className="screen-tasks__footer">
          <Text>© {new Date().getFullYear()} ООО «Хэдхантер»</Text>
        </Box>
      </Flex>
    </Flex>
  )
}
