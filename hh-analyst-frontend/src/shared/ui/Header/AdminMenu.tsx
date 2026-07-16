import { type RefObject, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ActionList, Button, Flex, useBreakpoint } from '@hh.ru/magritte-ui'
import { BarsOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { adminMenuItems, getAdminMenuItemPath } from './adminMenuItems'

export function AdminMenu() {
  const navigate = useNavigate()
  const location = useLocation()
  const isMobile = useBreakpoint().isMobile
  const [isOpen, setIsOpen] = useState(false)
  const activatorElementRef = useRef<HTMLDivElement>(null)
  const activatorRef = activatorElementRef as unknown as RefObject<HTMLElement>

  const handleNavigate = (path: string) => {
    setIsOpen(false)
    void navigate(getAdminMenuItemPath(path, location.pathname, location.search))
  }

  return (
    <div ref={activatorElementRef}>
      <Button
        mode="primary"
        size={isMobile ? 'small' : 'medium'}
        aria-label="Меню администратора"
        hideLabel
        icon={<BarsOutlinedSize24 />}
        onClick={() => {
          setIsOpen((value) => !value)
        }}
      />

      <ActionList
        visible={isOpen}
        onClose={() => {
          setIsOpen(false)
        }}
        dropProps={{
          activatorRef,
          placement: 'bottom-right',
          width: 240,
          role: 'menu',
        }}
      >
        <Flex direction="column" gap={8} className="header-menu">
          {adminMenuItems.map((item) => (
            <Button
              key={item.path}
              mode={item.view === 'profile' ? 'primary' : 'tertiary'}
              style="neutral"
              size="medium"
              icon={item.icon}
              stretched
              onClick={() => {
                handleNavigate(item.path)
              }}
            >
              {item.label}
            </Button>
          ))}
        </Flex>
      </ActionList>
    </div>
  )
}
