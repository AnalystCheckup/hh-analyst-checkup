import { useSearchParams } from 'react-router'

import { ADMIN_SETTINGS_MODAL } from './constants'

import { clearUrlModalSearch, URL_MODAL_SEARCH_PARAM } from '@/shared/lib/url-modal'

export function useAdminSettingsModal() {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeModal = searchParams.get(URL_MODAL_SEARCH_PARAM)

  const closeSettings = () => {
    setSearchParams(clearUrlModalSearch(searchParams.toString()))
  }

  return {
    closeSettings,
    isSettingsOpen: activeModal === ADMIN_SETTINGS_MODAL,
  }
}
