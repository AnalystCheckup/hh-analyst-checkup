import { type MouseEvent, useState } from 'react'
import { Avatar, Box, Card, Flex, Tag, Text } from '@hh.ru/magritte-ui'

import { roleView, statusView } from '../model/constants'
import type { AdminUser } from '../types'

import './AdminManagementPanel.scss'

import { getErrorMessage } from '@/shared/lib/errors'
import type { UserId } from '@/shared/types/ids'
import { DisableButton } from '@/shared/ui/DisableButton'
import { DisableUserDialog } from '@/shared/ui/DisableUserDialog'

type AdminItemProps = {
  admin: AdminUser
  canDisable: boolean
  onDisable: (userId: UserId) => Promise<void>
}

function getAdminName(admin: AdminUser): string {
  const name = [admin.lastName, admin.firstName]
    .map((namePart) => namePart?.trim())
    .filter(Boolean)
    .join(' ')

  return name || 'Имя не заполнено'
}

function getInitials(admin: AdminUser): string {
  return [admin.firstName, admin.lastName]
    .filter(Boolean)
    .map((namePart) => namePart?.charAt(0))
    .join('')
    .toUpperCase()
}

export function AdminItem({ admin, canDisable, onDisable }: AdminItemProps) {
  const [isDisableDialogOpen, setIsDisableDialogOpen] = useState(false)
  const [isDisabling, setIsDisabling] = useState(false)
  const [disableError, setDisableError] = useState<string | null>(null)
  const adminName = getAdminName(admin)
  const initials = getInitials(admin)
  const status = statusView[admin.status]

  const closeDisableDialog = () => {
    setIsDisableDialogOpen(false)
    setDisableError(null)
  }

  const handleDisableConfirm = async () => {
    setIsDisabling(true)
    setDisableError(null)

    try {
      await onDisable(admin.userId)
      closeDisableDialog()
    } catch (requestError) {
      setDisableError(
        getErrorMessage(requestError, 'Не удалось отключить администратора. Попробуйте ещё раз.'),
      )
    } finally {
      setIsDisabling(false)
    }
  }

  return (
    <Flex className="admin-management-item" width="100%">
      <Card
        Element="div"
        padding={16}
        borderRadius={12}
        borderWidth="default"
        borderStyle="phantom"
        style="primary"
        stretched
      >
        <Flex
          direction={{ xs: 'column', l: 'row' }}
          align={{ xs: 'flex-start', l: 'center' }}
          justify="space-between"
          gap={20}
          width="100%"
          className="admin-management-item__content"
        >
          <Flex direction="row" align="center" gap={16} className="admin-management-item__person">
            <Avatar
              mode={initials === '' ? 'placeholder' : 'letters'}
              letters={initials}
              style={admin.role === 'SUPER_ADMIN' ? 'color-2' : 'color-8'}
              size={48}
              aria-label={`Аватар ${adminName}`}
            />

            <Flex direction="column" gap={4} className="admin-management-item__identity">
              <Box className="admin-management-item__name">
                <Text typography="label-1-regular">{adminName}</Text>
              </Box>
              <Box className="admin-management-item__email">
                <Text typography="label-2-regular" style="secondary">
                  {admin.email}
                </Text>
              </Box>
            </Flex>
          </Flex>

          <Flex
            align={{ xs: 'flex-start', l: 'flex-end' }}
            direction="column"
            gap={10}
            className="admin-management-item__meta"
          >
            <Tag style={admin.role === 'SUPER_ADMIN' ? 'accent' : 'warning'} size="medium">
              {roleView[admin.role]}
            </Tag>
            <Tag style={status.style} size="medium">
              {status.text}
            </Tag>
          </Flex>
        </Flex>
      </Card>
      {canDisable ? (
        <Box
          className="admin-management-item__disable"
          onClick={(event: MouseEvent<HTMLElement>) => {
            event.stopPropagation()
          }}
        >
          <DisableButton
            canDisable
            loading={isDisabling}
            ariaLabel={`Отключить администратора ${adminName}`}
            onClick={() => {
              setIsDisableDialogOpen(true)
            }}
          />
        </Box>
      ) : null}
      <DisableUserDialog
        isOpen={isDisableDialogOpen}
        isSubmitting={isDisabling}
        error={disableError}
        userName={adminName}
        userEmail={admin.email}
        onClose={closeDisableDialog}
        onConfirm={() => void handleDisableConfirm()}
      />
    </Flex>
  )
}
