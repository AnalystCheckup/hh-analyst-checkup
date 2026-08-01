import type { ReactElement } from 'react'
import {
  AdjustmentsOutlinedSize16,
  ListOutlinedSize16,
  UserCircleOutlinedSize16,
  UserDoubleOutlinedSize16,
  UserSinglePlusOutlinedSize16,
} from '@hh.ru/magritte-ui/icon'

import type { UserRole } from '@/entities/session'
import { ADMIN_SETTINGS_MODAL } from '@/features/admin-settings'
import { buildUrlModalPath } from '@/shared/lib/url-modal'

export type AdminMenuItem = {
  label: string
  path: string
  icon: ReactElement
  view?: 'default' | 'profile'
  requiredRole?: UserRole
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
    label: 'Управление админами',
    path: '/admin-panel/admins',
    icon: <UserDoubleOutlinedSize16 initialColor="primary" />,
    requiredRole: 'SUPER_ADMIN',
  },
  {
    label: 'Создать админа',
    path: '?modal=create-admin',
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

export const getAdminMenuItems = (role?: UserRole): AdminMenuItem[] =>
  adminMenuItems.filter((item) => !item.requiredRole || item.requiredRole === role)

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

  return itemPath
}
