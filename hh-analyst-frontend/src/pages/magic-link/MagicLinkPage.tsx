import { Flex, Loader } from '@hh.ru/magritte-ui'

import { useMagicLink } from '@/features/auth/magic-link/model/useMagicLink'

export function MagicLinkPage() {
  useMagicLink()

  return (
    <Flex direction="column" align="center" justify="center" gap={16} height="100vh">
      <Loader size={48} aria-label="Авторизация" />
    </Flex>
  )
}
