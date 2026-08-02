import { Flex, Loader } from '@hh.ru/magritte-ui'

import { useMagicLink } from '@/features/auth/magic-link/model/useMagicLink'
import { ErrorState } from '@/shared/ui/error-state'

export function MagicLinkPage() {
  const { error } = useMagicLink()

  if (error) {
    return (
      <ErrorState
        title="Не удалось выполнить вход"
        description={error}
        actionLabel="Повторить"
        onAction={() => {
          window.location.reload()
        }}
      />
    )
  }

  return (
    <Flex direction="column" align="center" justify="center" gap={16} height="100vh">
      <Loader size={48} aria-label="Авторизация" />
    </Flex>
  )
}
