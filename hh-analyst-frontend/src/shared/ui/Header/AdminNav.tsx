import { useLocation, useNavigate } from 'react-router'
import { Button, Flex } from '@hh.ru/magritte-ui'

import { adminMenuItems, getAdminMenuItemPath } from './adminMenuItems'

export function AdminNav() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <Flex align="center" direction="row" gap={12} className="header-nav">
      {adminMenuItems.map((item) => {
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
