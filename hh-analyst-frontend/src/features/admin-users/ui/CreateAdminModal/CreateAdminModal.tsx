import { BottomSheet, Flex, Modal, useBreakpoint } from '@hh.ru/magritte-ui'
import { CrossOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { useCreateAdminForm } from '../../model/useCreateAdminForm'
import type { AdminUserResponse } from '../../types'

import { CreateAdminContent } from './CreateAdminModalContent'
import { CreateAdminFooter } from './CreateAdminModalFooter'
import { CreateAdminModalHeader } from './CreateAdminModalHeader'

type CreateAdminModalProps = {
  isOpen: boolean
  onClose: () => void
  onCreated: (admin: AdminUserResponse) => void
}

export function CreateAdminModal({ isOpen, onClose, onCreated }: CreateAdminModalProps) {
  const { isMobile } = useBreakpoint()

  const {
    email,
    firstName,
    lastName,
    password,
    error,
    isSubmitting,
    setEmail,
    setFirstName,
    setLastName,
    setPassword,
    handleSubmit,
  } = useCreateAdminForm({ onClose, onSuccess: onCreated })

  const content = (
    <CreateAdminContent
      email={email}
      firstName={firstName}
      lastName={lastName}
      password={password}
      error={error}
      isSubmitting={isSubmitting}
      setEmail={setEmail}
      setFirstName={setFirstName}
      setLastName={setLastName}
      setPassword={setPassword}
    />
  )

  const footer = (
    <CreateAdminFooter
      isSubmitting={isSubmitting}
      onSubmit={() => void handleSubmit()}
      onClose={onClose}
    />
  )

  if (isMobile) {
    return (
      <BottomSheet
        visible={isOpen}
        onClose={onClose}
        header={<CreateAdminModalHeader onClose={onClose} />}
        footer={footer}
      >
        <Flex direction="column" pt={25} pb={120}>
          {content}
        </Flex>
      </BottomSheet>
    )
  }

  return (
    <Modal
      visible={isOpen}
      onClose={onClose}
      title="Создать администратора"
      actions={[
        <CrossOutlinedSize24
          key="close"
          aria-label="close-create-admin"
          initialColor="secondary"
          onClick={onClose}
          data-qa="close-create-admin"
        />,
      ]}
      footer={footer}
    >
      <div style={{ minWidth: '400px', padding: '8px 0' }}>{content}</div>
    </Modal>
  )
}
