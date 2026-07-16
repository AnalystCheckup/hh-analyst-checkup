import { useNavigate } from 'react-router'
import { Box, Button, Flex, Text } from '@hh.ru/magritte-ui'

import { ProfileCard } from '@features/profile'
import { ResumeCard } from '@features/profile'
import Logo from '@shared/assets/hh-logo-red.svg'

import './ProfilePage.scss'

export function ProfilePage() {
  const navigate = useNavigate()

  const handleGoToTasks = () => {
    void navigate('/profile/tasks')
  }

  return (
    <Flex justify="center" className="screen-profile">
      <Flex direction="column" gap={30} className="screen-profile__container">
        <Flex align="center" gap={16} className="screen-profile__header">
          <img src={Logo} alt="logo-hh" className="screen-profile__logo" />
          <Text typography="title-3-semibold">Личный кабинет</Text>
        </Flex>

        <Flex
          direction={{ xs: 'column', l: 'row' }}
          gap={{ xs: 24, l: 40 }}
          className="screen-profile__cards"
        >
          <ProfileCard />
          <ResumeCard />
        </Flex>

        <Flex className="screen-profile__tasks">
          <Button mode="primary" size="large" stretched onClick={handleGoToTasks}>
            Перейти к заданиям
          </Button>
        </Flex>

        <Box className="screen-profile__footer">
          <Text>© {new Date().getFullYear()} ООО «Хэдхантер»</Text>
        </Box>
      </Flex>
    </Flex>
  )
}
