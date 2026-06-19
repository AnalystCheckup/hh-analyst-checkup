import { ActionBar, Button, Divider, Flex, useBreakpoint } from '@hh.ru/magritte-ui'

type FilterFooterProps = {
  handleResetAndClose: () => void
}

export function FilterFooter({ handleResetAndClose }: FilterFooterProps) {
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
            <Button
              style="accent"
              mode="tertiary"
              aria-label="Сбросить"
              onClick={handleResetAndClose}
            >
              Сбросить
            </Button>
          </>
        }
        primaryActions={
          <>
            <Button
              style="accent"
              mode="primary"
              aria-label="Показать задачи"
              onClick={handleResetAndClose}
            >
              Показать задачи
            </Button>
          </>
        }
      />
    </Flex>
  )
}
