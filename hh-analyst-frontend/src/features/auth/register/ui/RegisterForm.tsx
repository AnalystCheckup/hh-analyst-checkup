import { Box, Button, Flex, Input, Text } from '@hh.ru/magritte-ui'

import Logo from '@shared/assets/hh-logo-red.svg'

import { useRegisterForm } from '../model/useRegisterForm'

import './RegisterForm.scss'

export function RegisterForm() {
  const { error, isSubmitting, name, setName, surname, setSurname, submit } = useRegisterForm()

  const handleSubmit = () => {
    void submit()
  }

  return (
    <Flex
      direction="column"
      align="center"
      justify="center"
      height="100vh"
      className="screen-auth-register"
    >
      <Flex px={45} py={70} direction="column" width={650} className="main-form-register">
        <img src={Logo} alt="logo-hh" />
        <h1>
          <Text typography="title-2-semibold">Регистрация</Text>
        </h1>
        <Flex direction="column" gap={40}>
          <Flex direction="column" gap={25}>
            <Input
              placeholder="Фамилия"
              value={surname}
              onChange={setSurname}
              size="large"
              elevatePlaceholder
              clearable
              className="main-form-register__input"
            />

            <Input
              placeholder="Имя"
              value={name}
              size="large"
              onChange={setName}
              elevatePlaceholder
              clearable
              className="main-form-register__input"
            />
          </Flex>

          <Box className="main-form-register__error" aria-live="polite">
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
            Зарегистрироваться
          </Button>
        </Flex>
      </Flex>
      <Box className="screen-auth-register__footer">
        <Text>© {new Date().getFullYear()} ООО «Хэдхантер»</Text>
      </Box>
    </Flex>
  )
}
