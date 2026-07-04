import type { KeyboardEvent } from 'react'
import { Button, Flex, Input, Text } from '@hh.ru/magritte-ui'
import { CrossOutlinedSize16, PlusOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

import './EmailListInput.scss'

type EmailListInputProps = {
  email: string
  emails: string[]
  isSubmitting: boolean
  placeholder: string
  setEmail: (value: string) => void
  addEmail: () => void
  removeEmail: (email: string) => void
  onEmailKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
}

export function EmailListInput({
  email,
  emails,
  isSubmitting,
  placeholder,
  setEmail,
  addEmail,
  removeEmail,
  onEmailKeyDown,
}: EmailListInputProps) {
  return (
    <Flex direction="column" gap={12} className="email-list-input">
      <Flex gap={12} align="flex-start" className={`email-list-input__row`}>
        <Input
          placeholder={placeholder}
          value={email}
          onChange={setEmail}
          onKeyDown={onEmailKeyDown}
          elevatePlaceholder
          clearable
          className={`email-list-input__field`}
        />

        <Button
          mode="secondary"
          icon={<PlusOutlinedSize16 initialColor="primary" />}
          iconPosition="left"
          onClick={addEmail}
          disabled={isSubmitting}
        >
          Добавить
        </Button>
      </Flex>

      {emails.length > 0 ? (
        <Flex direction="column" gap={8} className={`email-list-input__list`}>
          {emails.map((itemEmail) => (
            <Flex
              key={itemEmail}
              justify="space-between"
              align="center"
              className={`email-list-input__item`}
            >
              <Text typography="label-1-regular">{itemEmail}</Text>

              <button
                type="button"
                className={`email-list-input__remove`}
                onClick={() => {
                  removeEmail(itemEmail)
                }}
                aria-label={`Удалить ${itemEmail}`}
              >
                <CrossOutlinedSize16 initialColor="secondary" />
              </button>
            </Flex>
          ))}
        </Flex>
      ) : null}
    </Flex>
  )
}
