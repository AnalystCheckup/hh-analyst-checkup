import { useNavigate } from 'react-router'
import { Button, Flex, useBreakpoint } from '@hh.ru/magritte-ui'

import Logo from '../../assets/hhXAnalysts.svg'

import './Header.scss'

export function Header() {
  const navigate = useNavigate()
  const isMobile = useBreakpoint().isMobile

  return (
    <Flex
      width="100%"
      justify="space-between"
      direction="row"
      px={!isMobile ? 60 : 15}
      py={15}
      className="header"
    >
      <img src={Logo} alt="logo" className="header__logo" />
      <Flex className="header-right" align="center" direction="row" gap={25}>
        <Flex align="center" direction="row" gap={25}>
          <Button
            mode="primary"
            style="constant"
            size={isMobile ? 'small' : 'medium'}
            title="Профиль"
            onClick={() => {
              void navigate('/profile')
            }}
          >
            Профиль
          </Button>
        </Flex>
      </Flex>
    </Flex>
  )
}
