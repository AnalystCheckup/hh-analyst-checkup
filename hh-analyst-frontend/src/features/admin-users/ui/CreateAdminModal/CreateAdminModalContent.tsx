import type { KeyboardEvent } from 'react'
import { Box, Flex, Text } from '@hh.ru/magritte-ui'

import { EmailListInput } from '@/shared/ui/EmailListInput'

type CreateAdminContentProps = {
  email: string
  emails: string[]
  error: string | null
  isSubmitting: boolean
  setEmail: (value: string) => void
  addEmail: () => void
  removeEmail: (email: string) => void
  onEmailKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
}

export function CreateAdminContent({
  email,
  emails,
  error,
  isSubmitting,
  setEmail,
  addEmail,
  removeEmail,
  onEmailKeyDown,
}: CreateAdminContentProps) {
  return (
    <Flex direction="column" gap={24} className="create-admin-modal">
      <EmailListInput
        email={email}
        emails={emails}
        isSubmitting={isSubmitting}
        placeholder="Почта администратора"
        setEmail={setEmail}
        addEmail={addEmail}
        removeEmail={removeEmail}
        onEmailKeyDown={onEmailKeyDown}
      />

      <Box className="create-admin-modal__error" aria-live="polite">
        {error ? <Text style="negative">{error}</Text> : <Text>&nbsp;</Text>}
      </Box>
    </Flex>
  )
}
