import { type ComponentProps, type RefObject, useMemo, useRef, useState } from 'react'
import { ActionList, Box, DatePicker, DateTimeInput } from '@hh.ru/magritte-ui'

type DateType = Date | number | string
type DatePickerLocale = ComponentProps<typeof DatePicker>['locale']

const monthNames = [
  'январь',
  'февраль',
  'март',
  'апрель',
  'май',
  'июнь',
  'июль',
  'август',
  'сентябрь',
  'октябрь',
  'ноябрь',
  'декабрь',
]

const dayNames = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб']

const ruDatePickerLocale = {
  code: 'ru',
  localize: {
    month: (month: number) => monthNames[month] ?? '',
    day: (day: number) => dayNames[day] ?? '',
    ordinalNumber: (value: number) => value.toString(),
  },
  options: {
    weekStartsOn: 1,
    firstWeekContainsDate: 1,
  },
} as unknown as DatePickerLocale

const parseIsoDate = (value: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) {
    return null
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)

  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null
}

const toDisplayDate = (date: Date): string => {
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  return `${day}.${month}.${date.getFullYear().toString()}`
}

const toIsoDate = (date: Date): string => {
  const year = date.getFullYear().toString()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  return `${year}-${month}-${day}`
}

const parseDisplayDate = (value: string): Date | null => {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)
  if (!match) {
    return null
  }

  return parseIsoDate(`${match[3] ?? ''}-${match[2] ?? ''}-${match[1] ?? ''}`)
}

type BirthDateInputProps = {
  value: string
  disabled: boolean
  onChange: (value: string) => void
}

export function BirthDateInput({ value, disabled, onChange }: BirthDateInputProps) {
  const selectedDate = useMemo(() => parseIsoDate(value), [value])
  const [inputValue, setInputValue] = useState(() =>
    selectedDate ? toDisplayDate(selectedDate) : '',
  )
  const [displayDate, setDisplayDate] = useState<DateType>(
    selectedDate ?? new Date(new Date().getFullYear() - 18, 0, 1),
  )
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const datePickerButtonRef = useRef<HTMLButtonElement>(null)
  const activatorRef = datePickerButtonRef as RefObject<HTMLElement>

  const maxDate = useMemo(() => {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - 1)
    return date
  }, [])

  return (
    <Box width={'100%'}>
      <DateTimeInput
        width={'100%'}
        dateMask="dd.mm.yyyy"
        value={inputValue}
        onChange={(nextValue) => {
          setInputValue(nextValue)

          if (nextValue === '') {
            onChange('')
            return
          }

          const nextDate = parseDisplayDate(nextValue)
          if (nextDate) {
            onChange(toIsoDate(nextDate))
          }
        }}
        placeholder="Дата рождения"
        elevatePlaceholder
        size="large"
        disabled={disabled}
        buttonRef={datePickerButtonRef}
        onButtonClick={() => {
          setIsDatePickerOpen((currentValue) => {
            if (!currentValue) {
              setDisplayDate(selectedDate ?? new Date(new Date().getFullYear() - 18, 0, 1))
            }
            return !currentValue
          })
        }}
      />
      <ActionList
        visible={isDatePickerOpen}
        onClose={() => {
          setIsDatePickerOpen(false)
        }}
        dropProps={{
          activatorRef,
          placement: 'bottom-left',
          padding: 0,
          role: 'dialog',
          width: 375,
        }}
      >
        <DatePicker
          enabledCalendars="dd.mm.yyyy"
          locale={ruDatePickerLocale}
          selectedDate={selectedDate}
          displayDate={displayDate}
          onDisplayDateChange={setDisplayDate}
          maxDate={maxDate}
          onDateSelect={(dateValue: DateType) => {
            const nextDate = new Date(dateValue)
            if (Number.isNaN(nextDate.getTime()) || nextDate > maxDate) {
              return
            }

            setDisplayDate(nextDate)
            setInputValue(toDisplayDate(nextDate))
            onChange(toIsoDate(nextDate))
            setIsDatePickerOpen(false)
          }}
          showAdjacentDays
          showControls
          showHeader
          showHeaderDate
          showWeekdays
          fixedWeeks
          stretched
          paddingsHorizontalDesktop={0}
        />
      </ActionList>
    </Box>
  )
}
