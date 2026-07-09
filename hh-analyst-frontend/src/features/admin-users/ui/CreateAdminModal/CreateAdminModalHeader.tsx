import { Flex, Text } from '@hh.ru/magritte-ui'
import { CrossOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

type CreateAdminModalHeaderProps = {
  onClose: () => void
}

export function CreateAdminModalHeader({ onClose }: CreateAdminModalHeaderProps) {
  return (
    <Flex justify="space-between" direction="row" px={12} pt={12}>
      <Text typography="title-2-semibold">Создать администратора</Text>

      <CrossOutlinedSize24
        aria-label="close-create-admin"
        initialColor="secondary"
        onClick={onClose}
        data-qa="close-create-admin"
      />
    </Flex>
  )
}
