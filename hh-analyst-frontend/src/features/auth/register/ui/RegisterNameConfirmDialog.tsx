import { BottomSheet, Flex, Modal, Text, useBreakpoint } from '@hh.ru/magritte-ui'
import { CrossOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import type { RegisterFormValues } from '../types'

import { RegisterNameConfirmDialogFooter } from './RegisterNameConfirmDialogFooter'

type RegisterNameConfirmDialogProps = {
  values: RegisterFormValues | null
  isSubmitting: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function RegisterNameConfirmDialog({
  values,
  isSubmitting,
  onConfirm,
  onCancel,
}: RegisterNameConfirmDialogProps) {
  const { isMobile } = useBreakpoint()
  const isOpen = values !== null
  const fullName = values
    ? [values.surname, values.name, values.middleName].filter(Boolean).join(' ')
    : ''

  const handleClose = () => {
    if (!isSubmitting) {
      onCancel()
    }
  }

  const body = (
    <Flex direction="column" gap={20}>
      <Flex direction="column" gap={6}>
        <Text typography="label-3-regular" style="secondary">
          ФИО
        </Text>
        <Text typography="paragraph-2-regular">{fullName}</Text>
      </Flex>

      <Text style="tertiary">После регистрации изменить ФИО будет нельзя.</Text>
    </Flex>
  )

  const footer = (
    <RegisterNameConfirmDialogFooter
      isSubmitting={isSubmitting}
      onConfirm={onConfirm}
      onCancel={onCancel}
    />
  )

  if (isMobile) {
    return (
      <BottomSheet
        visible={isOpen}
        onClose={handleClose}
        footer={footer}
        header={
          <Flex justify="space-between" p={16} style={{ background: 'white' }}>
            <Text typography="title-3-semibold">Проверьте ваши данные</Text>

            <CrossOutlinedSize24
              aria-label="Закрыть подтверждение ФИО"
              initialColor="secondary"
              onClick={handleClose}
            />
          </Flex>
        }
      >
        <Flex pt={20} pb={40}>
          {body}
        </Flex>
      </BottomSheet>
    )
  }

  return (
    <Modal
      visible={isOpen}
      size="medium"
      onClose={handleClose}
      footer={footer}
      title="Проверьте ваши данные"
      actions={[
        <CrossOutlinedSize24
          key="close"
          aria-label="Закрыть подтверждение ФИО"
          initialColor="secondary"
          onClick={handleClose}
        />,
      ]}
    >
      {body}
    </Modal>
  )
}
