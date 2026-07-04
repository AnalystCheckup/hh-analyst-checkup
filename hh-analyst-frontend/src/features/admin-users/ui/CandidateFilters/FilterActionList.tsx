import { type RefObject, useRef, useState } from 'react'
import { ActionList, Box, Button, Flex, Link, Text } from '@hh.ru/magritte-ui'
import { ChevronDownOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

type FilterActionListOption<T extends string> = {
  value: T
  label: string
}

type FilterActionListProps<T extends string> = {
  label: string
  value: T | undefined
  emptyLabel: string
  options: Array<FilterActionListOption<T>>
  onChange: (value: T) => void
}

export function FilterActionList<T extends string>({
  label,
  value,
  emptyLabel,
  options,
  onChange,
}: FilterActionListProps<T>) {
  const [visible, setVisible] = useState(false)

  const elementRef = useRef<HTMLDivElement>(null)
  const activatorRef = elementRef as RefObject<HTMLElement>

  const selectedOption = options.find((option) => option.value === value)
  const selectedLabel = selectedOption?.label ?? emptyLabel

  const close = () => {
    setVisible(false)
  }

  return (
    <>
      <Box ref={elementRef}>
        <Flex align="center" gap={6}>
          <Text typography="label-1-regular" style="primary">
            {label}:
          </Text>
          <Link
            Element="button"
            type="button"
            inline
            style="accent"
            mode="primary"
            typography="label-1-regular"
            iconRight={<ChevronDownOutlinedSize16 initialColor="accent" />}
            aria-expanded={visible}
            aria-label={`${label}: ${selectedLabel}`}
            onClick={() => {
              setVisible((currentVisible) => !currentVisible)
            }}
          >
            {selectedLabel}
          </Link>
        </Flex>
      </Box>

      <ActionList
        visible={visible}
        onClose={close}
        dropProps={{
          placement: 'bottom-left',
          forcePlacement: true,
          activatorRef,
          padding: 12,
        }}
      >
        <ul role="menu" aria-orientation="vertical" className="candidates-filters__list">
          {options.map((option) => (
            <li key={option.value} role="menuitem" className="candidates-filters__item">
              <Button
                stretched
                size="medium"
                style="neutral"
                mode={option.value === value ? 'primary' : 'tertiary'}
                onClick={() => {
                  onChange(option.value)
                  close()
                }}
              >
                {option.label}
              </Button>
            </li>
          ))}
        </ul>
      </ActionList>
    </>
  )
}
