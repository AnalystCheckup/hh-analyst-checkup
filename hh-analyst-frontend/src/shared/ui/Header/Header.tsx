import { useNavigate } from 'react-router'
import { Flex } from '@hh.ru/magritte-ui'

import Logo from '../../assets/hhXAnalysts.svg'

import { AdminMenu } from './AdminMenu'
import { AdminNav } from './AdminNav'
import { useHeaderCompact } from './useHeaderCompact'

import './Header.scss'

export function Header() {
  const isCompact = useHeaderCompact()
  const navigate = useNavigate()

  return (
    <Flex
      width="100%"
      justify="space-between"
      direction="row"
      px={!isCompact ? 60 : 15}
      py={15}
      className="header"
    >
      <button
        type="button"
        className="header__logo-button"
        aria-label="Открыть панель администратора"
        onClick={() => void navigate('/admin-panel')}
      >
        <img src={Logo} alt="logo" className="header__logo" />
      </button>
      <Flex align="center" direction="row" gap={25}>
        {isCompact ? <AdminMenu compact /> : <AdminNav />}
      </Flex>
    </Flex>
  )
}
