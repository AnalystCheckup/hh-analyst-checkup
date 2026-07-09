import type { ChangeEvent, KeyboardEvent, RefObject } from 'react'
import { Box, Flex, Text } from '@hh.ru/magritte-ui'

import { CreateCandidateFileUpload } from './CreateCandidateFileUpload'

import { EmailListInput } from '@/shared/ui/EmailListInput'

type CreateCandidateContentProps = {
  email: string
  emails: string[]
  error: string | null
  fileInputRef: RefObject<HTMLInputElement | null>
  isSubmitting: boolean
  selectedFile: File | null
  setEmail: (value: string) => void
  addEmail: () => void
  removeEmail: (email: string) => void
  selectFile: (file: File | null) => void
  openFilePicker: () => void
  onEmailKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void
}

export function CreateCandidateContent({
  email,
  emails,
  error,
  fileInputRef,
  isSubmitting,
  selectedFile,
  setEmail,
  addEmail,
  removeEmail,
  selectFile,
  openFilePicker,
  onEmailKeyDown,
  onFileChange,
}: CreateCandidateContentProps) {
  return (
    <Flex direction="column" gap={24} className="create-candidate-modal">
      <EmailListInput
        email={email}
        emails={emails}
        isSubmitting={isSubmitting}
        placeholder="Почта абитуриента"
        setEmail={setEmail}
        addEmail={addEmail}
        removeEmail={removeEmail}
        onEmailKeyDown={onEmailKeyDown}
      />

      <Box className="create-candidate-modal__divider" />

      <CreateCandidateFileUpload
        fileInputRef={fileInputRef}
        isSubmitting={isSubmitting}
        selectedFile={selectedFile}
        selectFile={selectFile}
        openFilePicker={openFilePicker}
        onFileChange={onFileChange}
      />

      <Box className="create-candidate-modal__error" aria-live="polite">
        {error ? <Text style="negative">{error}</Text> : <Text>&nbsp;</Text>}
      </Box>
    </Flex>
  )
}
