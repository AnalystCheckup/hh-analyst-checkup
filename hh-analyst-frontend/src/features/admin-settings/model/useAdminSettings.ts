import { useEffect, useState } from 'react'

import {
  changeConfiguration,
  getConfiguration,
  previewInviteEmail,
  startSelection,
} from '../api/settings'
import {
  getDeadlineParts,
  toDateTimeInputValue,
  toDateTimeLocalValue,
  toIsoDateTime,
} from '../lib/date'
import { getNonNegativeInteger } from '../lib/number'
import type { Configuration, ConfigurationUpdate } from '../types'

import { getErrorMessage } from '@/shared/lib/errors'

type AdminSettingsForm = {
  deadline: string
  countTasksWithCoding: string
  countTasksWithoutCoding: string
  countTasksForTest: string
  durationMinutesOfTest: string
  inviteMessage: string
}

const initialForm: AdminSettingsForm = {
  deadline: '',
  countTasksWithCoding: '',
  countTasksWithoutCoding: '',
  inviteMessage: '',
  countTasksForTest: '',
  durationMinutesOfTest: '',
}

function toForm(configuration: Configuration): AdminSettingsForm {
  return {
    deadline: configuration.deadline ? toDateTimeLocalValue(configuration.deadline) : '',
    countTasksWithCoding: configuration.countTasksWithCoding?.toString() ?? '',
    countTasksWithoutCoding: configuration.countTasksWithoutCoding?.toString() ?? '',
    inviteMessage: configuration.inviteMessage,
    countTasksForTest: configuration.countTasksForTest?.toString() ?? '',
    durationMinutesOfTest: configuration.durationMinutesOfTest?.toString() ?? '',
  }
}

function getConfigurationUpdate(form: AdminSettingsForm): ConfigurationUpdate | null {
  const countTasksWithCoding = getNonNegativeInteger(form.countTasksWithCoding)
  const countTasksWithoutCoding = getNonNegativeInteger(form.countTasksWithoutCoding)
  const deadline = toIsoDateTime(form.deadline)
  const inviteMessage = form.inviteMessage
  const countTasksForTest = getNonNegativeInteger(form.countTasksForTest)
  const durationMinutesOfTest = getNonNegativeInteger(form.durationMinutesOfTest)

  if (
    !deadline ||
    countTasksWithCoding === null ||
    countTasksWithoutCoding === null ||
    countTasksForTest === null ||
    durationMinutesOfTest === null
  ) {
    return null
  }

  return {
    deadline,
    countTasksWithCoding,
    countTasksWithoutCoding,
    inviteMessage,
    countTasksForTest,
    durationMinutesOfTest,
  }
}

export function useAdminSettings(isOpen: boolean) {
  const [configuration, setConfiguration] = useState<Configuration | null>(null)
  const [form, setForm] = useState<AdminSettingsForm>(initialForm)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [inviteEmailHtml, setInviteEmailHtml] = useState('')
  const [inviteEmailPreviewError, setInviteEmailPreviewError] = useState<string | null>(null)
  const [isInviteEmailPreviewLoading, setIsInviteEmailPreviewLoading] = useState(false)

  const isSelectionActive = configuration?.status === 'ACTIVE'
  const deadlineDate = getDeadlineParts(form.deadline).date
  const isFormComplete =
    toIsoDateTime(form.deadline) !== null &&
    getNonNegativeInteger(form.countTasksWithCoding) !== null &&
    getNonNegativeInteger(form.countTasksWithoutCoding) !== null &&
    getNonNegativeInteger(form.countTasksForTest) !== null &&
    getNonNegativeInteger(form.durationMinutesOfTest) !== null

  const refreshInviteEmailPreview = async () => {
    setIsInviteEmailPreviewLoading(true)
    setInviteEmailPreviewError(null)

    try {
      setInviteEmailHtml(await previewInviteEmail())
    } catch (requestError) {
      setInviteEmailPreviewError(
        getErrorMessage(requestError, 'Не удалось загрузить предпросмотр письма'),
      )
    } finally {
      setIsInviteEmailPreviewLoading(false)
    }
  }

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    let isActual = true

    const loadSettings = async () => {
      setIsLoading(true)
      setIsInviteEmailPreviewLoading(true)
      setError(null)
      setSuccess(null)
      setInviteEmailPreviewError(null)

      const [configurationResult, inviteEmailPreviewResult] = await Promise.allSettled([
        getConfiguration(),
        previewInviteEmail(),
      ])

      if (!isActual) {
        return
      }

      if (configurationResult.status === 'fulfilled') {
        setConfiguration(configurationResult.value)
        setForm(toForm(configurationResult.value))
      } else {
        setError(
          getErrorMessage(configurationResult.reason, 'Не удалось загрузить настройки отбора'),
        )
      }

      if (inviteEmailPreviewResult.status === 'fulfilled') {
        setInviteEmailHtml(inviteEmailPreviewResult.value)
      } else {
        setInviteEmailHtml('')
        setInviteEmailPreviewError(
          getErrorMessage(
            inviteEmailPreviewResult.reason,
            'Не удалось загрузить предпросмотр письма',
          ),
        )
      }

      setIsLoading(false)
      setIsInviteEmailPreviewLoading(false)
    }

    void loadSettings()

    return () => {
      isActual = false
    }
  }, [isOpen])

  const updateField = (field: keyof AdminSettingsForm, value: string) => {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }))
    setError(null)
    setSuccess(null)
  }

  const setDeadlineDate = (value: Date | number | string) => {
    const nextDate = new Date(value)

    if (Number.isNaN(nextDate.getTime())) {
      return
    }

    const { hours, minutes } = getDeadlineParts(form.deadline)
    updateField('deadline', toDateTimeInputValue(nextDate, hours, minutes))
  }

  const save = async () => {
    const configurationUpdate = getConfigurationUpdate(form)

    if (!configurationUpdate) {
      setError('Заполните дедлайн и количество задач')
      return
    }

    setIsSaving(true)
    setError(null)
    setSuccess(null)

    try {
      await changeConfiguration(configurationUpdate)

      const nextConfiguration = await getConfiguration()
      setConfiguration(nextConfiguration)
      setForm(toForm(nextConfiguration))
      setSuccess('Настройки сохранены')
      void refreshInviteEmailPreview()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Не удалось сохранить настройки'))
    } finally {
      setIsSaving(false)
    }
  }

  const start = async () => {
    const configurationUpdate = getConfigurationUpdate(form)

    if (!configurationUpdate) {
      setError('Заполните дедлайн и количество задач')
      return
    }

    setIsStarting(true)
    setError(null)
    setSuccess(null)

    try {
      await changeConfiguration(configurationUpdate)
      await startSelection()
      const nextConfiguration = await getConfiguration()
      setConfiguration(nextConfiguration)
      setForm(toForm(nextConfiguration))
      setSuccess('Отбор запущен')
      void refreshInviteEmailPreview()
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Не удалось запустить отбор'))
    } finally {
      setIsStarting(false)
    }
  }

  return {
    configuration,
    form,
    error,
    success,
    isLoading,
    isSaving,
    isStarting,
    inviteEmailHtml,
    inviteEmailPreviewError,
    isInviteEmailPreviewLoading,
    isSelectionActive,
    deadlineDate,
    isFormComplete,
    setDeadline: (value: string) => {
      updateField('deadline', value)
    },
    setCountTasksWithCoding: (value: string) => {
      updateField('countTasksWithCoding', value)
    },
    setCountTasksForTest: (value: string) => {
      updateField('countTasksForTest', value)
    },
    setDurationMinutesOfTest: (value: string) => {
      updateField('durationMinutesOfTest', value)
    },
    setCountTasksWithoutCoding: (value: string) => {
      updateField('countTasksWithoutCoding', value)
    },
    setInviteMessage: (value: string) => {
      updateField('inviteMessage', value)
    },
    setDeadlineDate,
    save: () => void save(),
    start: () => void start(),
  }
}
