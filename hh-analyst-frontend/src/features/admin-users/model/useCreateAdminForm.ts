import { type KeyboardEvent, useState } from 'react'

import { createAdmin } from '../api/admins'

type useCreateAdminFormProps = {
  onClose: () => void
  onSuccess: (adminEmails: string[]) => void
}

export function useCreateAdminForm({ onClose, onSuccess }: useCreateAdminFormProps) {
  const [email, setEmail] = useState<string>('')
  const [emails, setEmails] = useState<string[]>([])
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false)

  const addEmail = () => {
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      return
    }

    if (emails.includes(trimmedEmail)) {
      setError('Этот администратор уже добавлен в список')
      return
    }

    setEmails([...emails, trimmedEmail])
    setEmail('')
    setError(null)
  }

  // 3. Удаление email из списка
  const removeEmail = (emailToRemove: string) => {
    setEmails(emails.filter((item) => item !== emailToRemove))
  }

  // 4. Добавление по нажатию на Enter
  const onEmailKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      addEmail()
    }
  }

  const handleSubmit = async () => {
    if (emails.length === 0) {
      setError('Добавьте хотя бы один email адрес')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const createdAdminEmails = [...emails]

      await createAdmin({ emails })
      onSuccess(createdAdminEmails)
      setEmails([])
      onClose()
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError('Не удалось создать администраторов. Проверьте список и попробуйте еще раз')
      } else {
        setError('Не удалось создать администраторов. Попробуйте позже.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    email,
    emails,
    error,
    isSubmitting,
    setEmail,
    addEmail,
    removeEmail,
    onEmailKeyDown,
    handleSubmit,
  }
}
