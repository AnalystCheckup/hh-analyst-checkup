import { useLocation, useNavigate } from 'react-router'
import { Button, Flex } from '@hh.ru/magritte-ui'

import { getAdminMenuItemPath, getAdminMenuItems } from './adminMenuItems'

import { useAppSelector } from '@/app/store'
import { selectSessionUser } from '@/entities/session'

export function AdminNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const role = useAppSelector(selectSessionUser)?.role

  return (
    <Flex align="center" direction="row" gap={12} className="header-nav">
      {getAdminMenuItems(role).map((item) => {
        return (
          <Button
            key={item.path}
            mode={item.view === 'profile' ? 'primary' : 'tertiary'}
            style="constant"
            size="medium"
            onSurface
            onClick={() => {
              void navigate(getAdminMenuItemPath(item.path, location.pathname, location.search))
            }}
          >
            {item.label}
          </Button>
        )
      })}
    </Flex>
  )
}
