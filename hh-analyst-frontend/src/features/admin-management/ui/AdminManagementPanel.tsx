import { Flex, Loader, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import { useAdminManagement } from '../model/useAdminManagement'

import { AdminItem } from './AdminItem'

import './AdminManagementPanel.scss'

export function AdminManagementPanel() {
  const isMobile = useBreakpoint().isMobile
  const { admins, canDisable, error, handleAdminDisable, isLoading } = useAdminManagement()

  if (isLoading) {
    return (
      <Flex align="center" justify="center" height="100%">
        <Loader size={48} aria-label="Загрузка администраторов" />
      </Flex>
    )
  }

  return (
    <Flex direction="column" grow={1} px={!isMobile ? 60 : 15} py={50} gap={28}>
      {error ? <Text style="negative">{error}</Text> : null}

      <Flex direction="column" grow={1} gap={12} className="admin-management-list">
        {admins.length > 0 ? (
          admins.map((admin) => (
            <AdminItem
              key={admin.userId}
              admin={admin}
              canDisable={canDisable(admin)}
              onDisable={handleAdminDisable}
            />
          ))
        ) : (
          <Flex align="center" justify="center" grow={1}>
            <Text>Администраторы не найдены</Text>
          </Flex>
        )}
      </Flex>
    </Flex>
  )
}
