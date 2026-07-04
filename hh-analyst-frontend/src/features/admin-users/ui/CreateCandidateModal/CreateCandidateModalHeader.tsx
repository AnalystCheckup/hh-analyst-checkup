import { Flex, Text } from '@hh.ru/magritte-ui'
import { CrossOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

type CreateCandidateModalHeaderProps = {
  onClose: () => void
}

export function CreateCandidateModalHeader({ onClose }: CreateCandidateModalHeaderProps) {
  return (
    <Flex justify="space-between" direction="row" px={12} pt={12}>
      <Text typography="title-2-semibold">Отправить приглашения</Text>

      <CrossOutlinedSize24
        aria-label="close-create-candidate"
        initialColor="secondary"
        onClick={onClose}
        data-qa="close-create-candidate"
      />
    </Flex>
  )
}
