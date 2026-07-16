import { type ComponentProps, type RefObject, useRef, useState } from 'react'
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

type AdminSettingsDeadlineInputProps = {
  value: string
  selectedDate: Date | null
  disabled: boolean
  onChange: (value: string) => void
  onDateSelect: (value: DateType) => void
}

export function AdminSettingsDeadlineInput({
  value,
  selectedDate,
  disabled,
  onChange,
  onDateSelect,
}: AdminSettingsDeadlineInputProps) {
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false)
  const [displayDate, setDisplayDate] = useState<DateType>(selectedDate ?? new Date())
  const datePickerButtonRef = useRef<HTMLButtonElement>(null)
  const activatorRef = datePickerButtonRef as RefObject<HTMLElement>

  return (
    <Box>
      <DateTimeInput
        dateMask="dd.mm.yyyy"
        timeMask
        timeRounding={15}
        value={value}
        onChange={onChange}
        placeholder="Дедлайн"
        elevatePlaceholder
        size="large"
        disabled={disabled}
        buttonRef={datePickerButtonRef}
        onButtonClick={() => {
          setIsDatePickerOpen((currentValue) => {
            if (!currentValue) {
              setDisplayDate(selectedDate ?? new Date())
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
          minDate={new Date()}
          onDateSelect={(date: DateType) => {
            setDisplayDate(date)
            onDateSelect(date)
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
