import { useRef, useState } from 'react'

import { sendMagicLinks, sendMagicLinksViaFile } from '../api/admins'
import { isValidEmail } from '../lib/email'
import type { ShortCandidate } from '../types'

import { getErrorMessage } from '@/shared/lib/errors'
import { EMAILS_FILE_POLICY, validateFile } from '@/shared/lib/files'

const normalizeEmail = (email: string): string => email.trim().toLowerCase()

const toCreatedCandidates = (candidates: ShortCandidate[] | null | undefined): ShortCandidate[] =>
  Array.isArray(candidates) ? candidates : []

type UseCreateCandidateFormProps = {
  onSuccess: (createdCandidates: ShortCandidate[]) => void
}

export function useCreateCandidateForm({ onSuccess }: UseCreateCandidateFormProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [email, setEmail] = useState('')
  const [emails, setEmails] = useState<string[]>([])
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const addEmail = (): void => {
    const normalizedEmail = normalizeEmail(email)

    if (!normalizedEmail) {
      setError('Введите почту абитуриента')
      return
    }

    if (!isValidEmail(normalizedEmail)) {
      setError('Введите корректную почту')
      return
    }

    if (emails.includes(normalizedEmail)) {
      setError('Эта почта уже добавлен')
      return
    }

    setEmails((currentEmails) => [...currentEmails, normalizedEmail])
    setEmail('')
    setError(null)
  }

  const removeEmail = (emailToRemove: string): void => {
    setEmails((currentEmails) =>
      currentEmails.filter((currentEmail) => currentEmail !== emailToRemove),
    )
  }

  const openFilePicker = (): void => {
    fileInputRef.current?.click()
  }

  const selectFile = (file: File | null): void => {
    if (file) {
      const validationError = validateFile(file, EMAILS_FILE_POLICY)
      if (validationError) {
        setSelectedFile(null)
        setError(validationError)
        return
      }
    }

    setSelectedFile(file)
    setError(null)
  }

  const submit = async (): Promise<void> => {
    if (isSubmitting) {
      return
    }

    if (emails.length === 0 && !selectedFile) {
      setError('Добавьте почту или загрузите файл со списком')
      return
    }

    setError(null)
    setIsSubmitting(true)

    const createdCandidates: ShortCandidate[] = []

    try {
      if (emails.length > 0) {
        const candidatesFromEmails = await sendMagicLinks({ emails })
        createdCandidates.push(...toCreatedCandidates(candidatesFromEmails))
      }

      if (selectedFile) {
        const candidatesFromFile = await sendMagicLinksViaFile(selectedFile)
        createdCandidates.push(...toCreatedCandidates(candidatesFromFile))
      }

      setEmail('')
      setEmails([])
      setSelectedFile(null)
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          'Не удалось отправить приглашения. Проверьте список и попробуйте еще раз',
        ),
      )
      return
    } finally {
      setIsSubmitting(false)
    }

    onSuccess(createdCandidates)
  }

  return {
    addEmail,
    email,
    emails,
    error,
    fileInputRef,
    isSubmitting,
    openFilePicker,
    removeEmail,
    selectFile,
    selectedFile,
    setEmail,
    submit,
  }
}
