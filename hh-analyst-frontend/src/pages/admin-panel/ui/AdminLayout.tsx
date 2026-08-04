import { Outlet, useLocation, useSearchParams } from 'react-router'
import { Flex } from '@hh.ru/magritte-ui'

import './AdminLayout.scss'

import { AdminSettingsModal, useAdminSettingsModal } from '@/features/admin-settings'
import { type AdminUserResponse, CreateAdminModal } from '@/features/admin-users'
import { clearUrlModalSearch, URL_MODAL_SEARCH_PARAM } from '@/shared/lib/url-modal'
import { Footer } from '@/shared/ui/Footer'
import { Header } from '@/shared/ui/Header'

const CREATE_ADMIN_MODAL = 'create-admin'
const ADMIN_USERS_PATH = '/admin-panel/users'

function handleGlobalAdminCreated(admin: AdminUserResponse) {
  void admin
}

export function AdminLayout() {
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { closeSettings, isSettingsOpen } = useAdminSettingsModal()
  const isCreateAdminOpen =
    location.pathname !== ADMIN_USERS_PATH &&
    searchParams.get(URL_MODAL_SEARCH_PARAM) === CREATE_ADMIN_MODAL

  const closeCreateAdmin = () => {
    setSearchParams(clearUrlModalSearch(location.search))
  }

  return (
    <Flex direction="column" minHeight="100vh" className="admin-panel-layout">
      <Header />

      <Flex Element="main" direction="column" grow={1} width="100%">
        <Outlet />
      </Flex>

      <Footer />

      <AdminSettingsModal isOpen={isSettingsOpen} onClose={closeSettings} />
      <CreateAdminModal
        isOpen={isCreateAdminOpen}
        onClose={closeCreateAdmin}
        onCreated={handleGlobalAdminCreated}
      />
    </Flex>
  )
}
