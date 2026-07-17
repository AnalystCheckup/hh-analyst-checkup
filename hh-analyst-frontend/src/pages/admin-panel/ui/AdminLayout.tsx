import { Outlet } from 'react-router'
import { Flex } from '@hh.ru/magritte-ui'

import './AdminLayout.scss'

import { AdminSettingsModal, useAdminSettingsModal } from '@/features/admin-settings'
import { Footer } from '@/shared/ui/Footer'
import { Header } from '@/shared/ui/Header'

export function AdminLayout() {
  const { closeSettings, isSettingsOpen } = useAdminSettingsModal()

  return (
    <Flex direction="column" minHeight="100vh" className="admin-panel-layout">
      <Header />

      <Flex Element="main" direction="column" grow={1} width="100%">
        <Outlet />
      </Flex>

      <Footer />

      <AdminSettingsModal isOpen={isSettingsOpen} onClose={closeSettings} />
    </Flex>
  )
}
