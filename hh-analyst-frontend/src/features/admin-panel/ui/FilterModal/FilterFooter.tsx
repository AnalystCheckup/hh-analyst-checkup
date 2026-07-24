import { ActionBar, Button, Divider, Flex, useBreakpoint } from '@hh.ru/magritte-ui'

type FilterFooterProps = {
  onReset: () => void
  onApply: () => void
}

export function FilterFooter({ onReset, onApply }: FilterFooterProps) {
  const isMobile = useBreakpoint().isMobile

  return (
    <Flex width="100%" direction="column" gap={15}>
      <Divider />

      <ActionBar
        type="horizontal"
        padding={!isMobile ? 50 : 12}
        vertPadding={35}
        showDivider={false}
        secondaryActions={
          <>
            <Button style="accent" mode="tertiary" aria-label="Сбросить" onClick={onReset}>
              Сбросить
            </Button>
          </>
        }
        primaryActions={
          <>
            <Button style="accent" mode="primary" aria-label="Показать задачи" onClick={onApply}>
              Показать задачи
            </Button>
          </>
        }
      />
    </Flex>
  )
}
