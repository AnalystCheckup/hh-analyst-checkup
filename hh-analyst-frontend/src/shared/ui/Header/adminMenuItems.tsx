import type { ReactElement } from 'react'
import {
  AdjustmentsOutlinedSize16,
  ListOutlinedSize16,
  UserCircleOutlinedSize16,
  UserDoubleOutlinedSize16,
  UserSinglePlusOutlinedSize16,
} from '@hh.ru/magritte-ui/icon'

import { ADMIN_SETTINGS_MODAL } from '@/features/admin-settings'
import { buildUrlModalPath } from '@/shared/lib/url-modal'

export type AdminMenuItem = {
  label: string
  path: string
  icon: ReactElement
  view?: 'default' | 'profile'
}

export const adminMenuItems: AdminMenuItem[] = [
  {
    label: 'Задачи',
    path: '/admin-panel/tasks',
    icon: <ListOutlinedSize16 initialColor="primary" />,
  },
  {
    label: 'Абитуриенты',
    path: '/admin-panel/users',
    icon: <UserDoubleOutlinedSize16 initialColor="primary" />,
  },
  {
    label: 'Создать админа',
    path: '/admin-panel/users?modal=create-admin',
    icon: <UserSinglePlusOutlinedSize16 initialColor="primary" />,
  },
  {
    label: 'Настройки',
    path: `?modal=${ADMIN_SETTINGS_MODAL}`,
    icon: <AdjustmentsOutlinedSize16 initialColor="primary" />,
  },
  {
    label: 'Профиль',
    path: '/admin-panel/profile',
    icon: <UserCircleOutlinedSize16 initialColor="inverse" />,
    view: 'profile',
  },
]

const CREATE_ADMIN_PATH = '/admin-panel/users?modal=create-admin'

export const getAdminMenuItemPath = (
  itemPath: string,
  currentPathname: string,
  currentSearch: string,
): string => {
  if (itemPath.startsWith('?')) {
    const modal = new URLSearchParams(itemPath).get('modal')

    if (modal) {
      return buildUrlModalPath(currentPathname, currentSearch, modal)
    }
  }

  if (itemPath !== CREATE_ADMIN_PATH || currentPathname !== '/admin-panel/users') {
    return itemPath
  }

  const searchParams = new URLSearchParams(currentSearch)
  searchParams.set('modal', 'create-admin')

  return `/admin-panel/users?${searchParams.toString()}`
}
