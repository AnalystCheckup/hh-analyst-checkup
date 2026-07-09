import type { ChangeEvent, KeyboardEvent } from 'react'
import { BottomSheet, Flex, Modal, useBreakpoint } from '@hh.ru/magritte-ui'
import { CrossOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { useCreateCandidateForm } from '../../model/useCreateCandidateForm'
import type { ShortCandidate } from '../../types'

import { CreateCandidateContent } from './CreateCandidateContent'
import { CreateCandidateFooter } from './CreateCandidateFooter'
import { CreateCandidateModalHeader } from './CreateCandidateModalHeader'

import './CreateCandidateModal.scss'

type CreateCandidateModalProps = {
  isOpen: boolean
  onClose: () => void
  onCreated: (createdCandidates: ShortCandidate[]) => void
}

export function CreateCandidateModal({ isOpen, onClose, onCreated }: CreateCandidateModalProps) {
  const { isMobile } = useBreakpoint()

  const formState = useCreateCandidateForm({
    onSuccess: (createdCandidates: ShortCandidate[]) => {
      try {
        onCreated(createdCandidates)
      } finally {
        onClose()
      }
    },
  })

  const handleEmailKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter') {
      event.preventDefault()
      formState.addEmail()
    }
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>): void => {
    formState.selectFile(event.target.files?.[0] ?? null)
  }

  const content = (
    <CreateCandidateContent
      email={formState.email}
      emails={formState.emails}
      error={formState.error}
      fileInputRef={formState.fileInputRef}
      isSubmitting={formState.isSubmitting}
      selectedFile={formState.selectedFile}
      setEmail={formState.setEmail}
      addEmail={formState.addEmail}
      removeEmail={formState.removeEmail}
      selectFile={formState.selectFile}
      openFilePicker={formState.openFilePicker}
      onEmailKeyDown={handleEmailKeyDown}
      onFileChange={handleFileChange}
    />
  )

  const footer = (
    <CreateCandidateFooter
      isSubmitting={formState.isSubmitting}
      onClose={onClose}
      onSubmit={() => void formState.submit()}
    />
  )

  if (isMobile) {
    return (
      <BottomSheet
        visible={isOpen}
        onClose={onClose}
        header={<CreateCandidateModalHeader onClose={onClose} />}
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
      title="Отправить приглашения"
      footer={footer}
      actions={[
        <CrossOutlinedSize24
          key="close"
          aria-label="close-filters"
          initialColor="secondary"
          onClick={onClose}
          data-qa="close-filters"
        />,
      ]}
    >
      {content}
    </Modal>
  )
}
