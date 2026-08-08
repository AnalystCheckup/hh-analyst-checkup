export function toDateTimeLocalValue(value: string): string {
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

export function toDateTimeInputValue(date: Date, hours: string, minutes: string): string {
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear().toString()

  return `${day}.${month}.${year}, ${hours}:${minutes}`
}

export function getDeadlineParts(value: string): {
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

export function toIsoDateTime(value: string): string | null {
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
