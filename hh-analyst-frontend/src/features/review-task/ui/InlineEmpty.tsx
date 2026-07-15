import { Card, Text } from '@hh.ru/magritte-ui'

type Props = { text: string }

export function InlineEmpty({ text }: Props) {
  return (
    <Card
      Element="div"
      padding={12}
      borderRadius={12}
      style="secondary"
      borderWidth="none"
      stretched
    >
      <Text style="primary">{text}</Text>
    </Card>
  )
}
