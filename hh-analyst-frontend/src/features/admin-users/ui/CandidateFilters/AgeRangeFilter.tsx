import { type CSSProperties, type RefObject, useRef, useState } from 'react'
import { ActionList, Box, Flex, Link, Text } from '@hh.ru/magritte-ui'
import { ChevronDownOutlinedSize16 } from '@hh.ru/magritte-ui/icon'

type AgeRangeFilterProps = {
  minAge: number
  maxAge: number
  lowerAge: number
  upperAge: number
  onChange: (ageFrom: number, ageTo: number) => void
}

export function AgeRangeFilter({
  minAge,
  maxAge,
  lowerAge,
  upperAge,
  onChange,
}: AgeRangeFilterProps) {
  const [visible, setVisible] = useState(false)
  const elementRef = useRef<HTMLDivElement>(null)
  const activatorRef = elementRef as RefObject<HTMLElement>
  const selectedRangeStart = (lowerAge / maxAge) * 100
  const selectedRangeEnd = (upperAge / maxAge) * 100

  return (
    <>
      <Box ref={elementRef}>
        <Flex align="center" gap={6}>
          <Text typography="label-1-regular">Возраст:</Text>
          <Link
            Element="button"
            type="button"
            inline
            style="accent"
            mode="primary"
            typography="label-1-regular"
            iconRight={<ChevronDownOutlinedSize16 initialColor="accent" />}
            aria-expanded={visible}
            aria-label={`Возраст: от ${lowerAge.toString()} до ${upperAge.toString()}`}
            onClick={() => {
              setVisible((currentVisible) => !currentVisible)
            }}
          >
            {lowerAge}–{upperAge}
          </Link>
        </Flex>
      </Box>

      <ActionList
        visible={visible}
        onClose={() => {
          setVisible(false)
        }}
        dropProps={{
          placement: 'bottom-left',
          forcePlacement: true,
          activatorRef,
          padding: 16,
          role: 'dialog',
          width: 280,
        }}
      >
        <fieldset className="candidates-filters__age">
          <legend className="candidates-filters__visually-hidden">Диапазон возраста</legend>
          <Flex justify="space-between" align="center" className="candidates-filters__age-header">
            <Text typography="subtitle-4-semibold">Возраст</Text>
            <Text typography="label-2-regular" style="secondary" aria-live="polite">
              {lowerAge}–{upperAge} лет
            </Text>
          </Flex>
          <div
            className="candidates-filters__age-slider"
            style={
              {
                '--range-start': `${selectedRangeStart.toString()}%`,
                '--range-end': `${selectedRangeEnd.toString()}%`,
              } as CSSProperties
            }
          >
            <input
              aria-label="Возраст от"
              type="range"
              min={minAge}
              max={maxAge}
              value={lowerAge}
              onChange={(event) => {
                onChange(Math.min(Number(event.target.value), upperAge), upperAge)
              }}
            />
            <input
              aria-label="Возраст до"
              type="range"
              min={minAge}
              max={maxAge}
              value={upperAge}
              onChange={(event) => {
                onChange(lowerAge, Math.max(Number(event.target.value), lowerAge))
              }}
            />
          </div>
          <Flex justify="space-between" className="candidates-filters__age-limits">
            <Text typography="label-2-regular" style="secondary">
              {minAge}
            </Text>
            <Text typography="label-2-regular" style="secondary">
              {maxAge}
            </Text>
          </Flex>
        </fieldset>
      </ActionList>
    </>
  )
}
