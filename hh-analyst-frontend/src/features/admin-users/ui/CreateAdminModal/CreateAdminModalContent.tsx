import { Box, Flex, Input, Text } from '@hh.ru/magritte-ui'

type CreateAdminContentProps = {
  email: string
  firstName: string
  lastName: string
  password: string
  error: string | null
  isSubmitting: boolean
  setEmail: (value: string) => void
  setFirstName: (value: string) => void
  setLastName: (value: string) => void
  setPassword: (value: string) => void
}

export function CreateAdminContent({
  email,
  firstName,
  lastName,
  password,
  error,
  isSubmitting,
  setEmail,
  setFirstName,
  setLastName,
  setPassword,
}: CreateAdminContentProps) {
  return (
    <Flex direction="column" gap={24} className="create-admin-modal">
      <Flex direction="column" gap={12}>
        <Input
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="Почта администратора"
          elevatePlaceholder
          size="large"
          disabled={isSubmitting}
          autoComplete="email"
        />
        <Flex direction={{ xs: 'column', m: 'row' }} gap={12}>
          <Input
            value={firstName}
            onChange={setFirstName}
            placeholder="Имя"
            elevatePlaceholder
            size="large"
            disabled={isSubmitting}
            autoComplete="given-name"
          />
          <Input
            value={lastName}
            onChange={setLastName}
            placeholder="Фамилия"
            elevatePlaceholder
            size="large"
            disabled={isSubmitting}
            autoComplete="family-name"
          />
        </Flex>
        <Input
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Пароль"
          elevatePlaceholder
          size="large"
          disabled={isSubmitting}
          autoComplete="new-password"
        />
        <Text typography="label-2-regular" style="secondary">
          От 8 до 64 символов
        </Text>
      </Flex>

      <Box className="create-admin-modal__error" aria-live="polite">
        {error ? <Text style="negative">{error}</Text> : <Text>&nbsp;</Text>}
      </Box>
    </Flex>
  )
}
