import { useEffect, useState } from 'react'

import { changeConfiguration, getConfiguration, startSelection } from '../api/settings'
import type { Configuration, ConfigurationUpdate } from '../types'

type AdminSettingsForm = {
  deadline: string
  countTasksWithCoding: string
  countTasksWithoutCoding: string
}

const initialForm: AdminSettingsForm = {
  deadline: '',
  countTasksWithCoding: '',
  countTasksWithoutCoding: '',
}

function toDateTimeLocalValue(value: string): string {
  if (!value) {
    return ''
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ''
  }

  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear().toString()
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')

  return `${day}.${month}.${year}, ${hours}:${minutes}`
}

function toDateTimeInputValue(date: Date, hours: string, minutes: string): string {
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear().toString()

  return `${day}.${month}.${year}, ${hours}:${minutes}`
}

function getDeadlineParts(value: string): {
  date: Date | null
  hours: string
  minutes: string
} {
  const match = /^(\d{2})\.(\d{2})\.(\d{4}),\s(\d{2}):(\d{2})$/.exec(value)

  if (!match) {
    return {
      date: null,
      hours: '23',
      minutes: '59',
    }
  }

  const day = match[1] ?? ''
  const month = match[2] ?? ''
  const year = match[3] ?? ''
  const hours = match[4] ?? '23'
  const minutes = match[5] ?? '59'
  const date = new Date(Number(year), Number(month) - 1, Number(day))

  if (
    Number.isNaN(date.getTime()) ||
    date.getDate().toString().padStart(2, '0') !== day ||
    (date.getMonth() + 1).toString().padStart(2, '0') !== month ||
    date.getFullYear().toString() !== year
  ) {
    return {
      date: null,
      hours,
      minutes,
    }
  }

  return {
    date,
    hours,
    minutes,
  }
}

function toIsoDateTime(value: string): string | null {
  const match = /^(\d{2})\.(\d{2})\.(\d{4}),\s(\d{2}):(\d{2})$/.exec(value)

  if (!match) {
    return null
  }

  const day = match[1] ?? ''
  const month = match[2] ?? ''
  const year = match[3] ?? ''
  const hours = match[4] ?? ''
  const minutes = match[5] ?? ''
  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hours),
    Number(minutes),
  )

  if (
    Number.isNaN(date.getTime()) ||
    date.getDate().toString().padStart(2, '0') !== day ||
    (date.getMonth() + 1).toString().padStart(2, '0') !== month ||
    date.getFullYear().toString() !== year
  ) {
    return null
  }

  return date.toISOString()
}

function toForm(configuration: Configuration): AdminSettingsForm {
  return {
    deadline: configuration.deadline ? toDateTimeLocalValue(configuration.deadline) : '',
    countTasksWithCoding: configuration.countTasksWithCoding?.toString() ?? '',
    countTasksWithoutCoding: configuration.countTasksWithoutCoding?.toString() ?? '',
  }
}

function getNonNegativeInteger(value: string): number | null {
  if (!/^\d+$/.test(value)) {
    return null
  }

  return Number(value)
}

function getConfigurationUpdate(form: AdminSettingsForm): ConfigurationUpdate | null {
  const countTasksWithCoding = getNonNegativeInteger(form.countTasksWithCoding)
  const countTasksWithoutCoding = getNonNegativeInteger(form.countTasksWithoutCoding)
  const deadline = toIsoDateTime(form.deadline)

  if (!deadline || countTasksWithCoding === null || countTasksWithoutCoding === null) {
    return null
  }

  return {
    deadline,
    countTasksWithCoding,
    countTasksWithoutCoding,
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

  const isSelectionActive = configuration?.status === 'ACTIVE'
  const deadlineDate = getDeadlineParts(form.deadline).date
  const isFormComplete =
    toIsoDateTime(form.deadline) !== null &&
    getNonNegativeInteger(form.countTasksWithCoding) !== null &&
    getNonNegativeInteger(form.countTasksWithoutCoding) !== null

  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    let isActual = true

    const loadSettings = async () => {
      setIsLoading(true)
      setError(null)
      setSuccess(null)

      try {
        const nextConfiguration = await getConfiguration()

        if (!isActual) {
          return
        }

        setConfiguration(nextConfiguration)
        setForm(toForm(nextConfiguration))
      } catch {
        if (isActual) {
          setError('Не удалось загрузить настройки отбора')
        }
      } finally {
        if (isActual) {
          setIsLoading(false)
        }
      }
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
    } catch {
      setError('Не удалось сохранить настройки')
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
    } catch {
      setError('Не удалось запустить отбор')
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
    isSelectionActive,
    deadlineDate,
    isFormComplete,
    setDeadline: (value: string) => {
      updateField('deadline', value)
    },
    setCountTasksWithCoding: (value: string) => {
      updateField('countTasksWithCoding', value)
    },
    setCountTasksWithoutCoding: (value: string) => {
      updateField('countTasksWithoutCoding', value)
    },
    setDeadlineDate,
    save: () => void save(),
    start: () => void start(),
  }
}
