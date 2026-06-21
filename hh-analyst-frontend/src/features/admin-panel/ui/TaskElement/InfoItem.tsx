import { Flex, Text, useBreakpoint } from '@hh.ru/magritte-ui'

type InfoItemProps = {
  label: string
  value: string
}

export function InfoItem({ label, value }: InfoItemProps) {
  const isMobile = useBreakpoint().isMobile

  return (
    <Flex
      direction={isMobile ? 'row' : 'column'}
      justify="space-between"
      align={isMobile ? 'center' : 'center'}
      gap={4}
    >
      <Text style="secondary">{label}</Text>
      <Text>{value}</Text>
    </Flex>
  )
}
