import { useEffect, useState } from 'react'

import { disableAdmin, getAllAdmins } from '../api/admins'
import type { AdminUser } from '../types'

import { getErrorMessage } from '@/shared/lib/errors'
import type { UserId } from '@/shared/types/ids'

export function useAdminManagement() {
  const [admins, setAdmins] = useState<AdminUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const canDisable = (admin: AdminUser): boolean => {
    if (admin.role === 'SUPER_ADMIN') {
      return false
    }

    return admin.status !== 'DISABLED'
  }

  const handleAdminDisable = async (userId: UserId): Promise<void> => {
    const disabledAdmin = await disableAdmin(userId)

    setAdmins((currentAdmins) =>
      currentAdmins.map((admin) => (admin.userId === disabledAdmin.userId ? disabledAdmin : admin)),
    )
  }

  useEffect(() => {
    const load = async () => {
      try {
        setIsLoading(true)
        setError(null)

        const admins = await getAllAdmins()
        setAdmins(admins)
      } catch (requestError) {
        setError(getErrorMessage(requestError, 'Не удалось загрузить администраторов.'))
      } finally {
        setIsLoading(false)
      }
    }

    void load()
  }, [])

  return {
    admins,
    canDisable,
    error,
    handleAdminDisable,
    isLoading,
    setAdmins,
  }
}
