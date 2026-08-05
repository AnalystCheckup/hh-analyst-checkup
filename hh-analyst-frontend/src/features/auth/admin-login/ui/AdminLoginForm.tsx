import { type KeyboardEvent } from 'react'
import { Box, Button, Flex, Input, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import Logo from '@shared/assets/hh-logo-red.svg'

import { useAdminLoginForm } from '../model/useAdminLoginForm'

import './AdminLoginForm.scss'

export function AdminLoginForm() {
  const { email, error, isSubmitting, password, setEmail, setPassword, submit } =
    useAdminLoginForm()
  const isMobile = useBreakpoint().isMobile

  const handleSubmit = () => {
    void submit()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      void submit()
    }
  }

  return (
    <Box className="screen-admin-login">
      <Box className="screen-admin-login__content">
        <Flex direction="column" className="admin-login-form">
          <img src={Logo} alt="logo-hh" />
          <h1>
            <Text
              typography={isMobile ? 'title-3-semibold' : 'title-2-semibold'}
              className="admin-login-form__title"
            >
              Вход для администраторов
            </Text>
          </h1>
          <Flex direction="column" gap={24}>
            <Input
              placeholder="Почта"
              value={email}
              onChange={setEmail}
              onKeyDown={handleKeyDown}
              size="large"
              elevatePlaceholder
              clearable
              autoComplete="email"
              className="admin-login-form__input"
            />
            <Input
              placeholder="Пароль"
              type="password"
              value={password}
              onChange={setPassword}
              onKeyDown={handleKeyDown}
              size="large"
              elevatePlaceholder
              autoComplete="current-password"
              className="admin-login-form__input"
            />

            <Box className="admin-login-form__error" aria-live="polite">
              {error ? <Text style="negative">{error}</Text> : <Text>&nbsp;</Text>}
            </Box>

            <Button
              mode="primary"
              style="accent"
              size="medium"
              disabled={isSubmitting}
              loading={isSubmitting}
              onClick={handleSubmit}
            >
              Войти
            </Button>
          </Flex>
        </Flex>
      </Box>
      <Box className="screen-admin-login__footer">
        <Text>© {new Date().getFullYear()} ООО «Хэдхантер»</Text>
      </Box>
    </Box>
  )
}
