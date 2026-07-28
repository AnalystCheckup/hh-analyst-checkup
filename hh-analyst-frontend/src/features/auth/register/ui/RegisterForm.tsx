import type { ChangeEvent } from 'react'
import { Box, Button, Checkbox, Flex, Input, Text } from '@hh.ru/magritte-ui'

import Logo from '@shared/assets/hh-logo-red.svg'

import { useRegisterForm } from '../model/useRegisterForm'

import './RegisterForm.scss'

export function RegisterForm() {
  const {
    error,
    isSubmitting,
    name,
    setName,
    surname,
    setSurname,
    middleName,
    setMiddleName,
    submit,
    withoutMiddleName,
    setWithoutMiddleName,
  } = useRegisterForm()

  const handleSubmit = () => {
    void submit()
  }

  const handleWithoutMiddleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked
    setWithoutMiddleName(checked)

    if (checked) {
      setMiddleName('')
    }
  }

  return (
    <Flex
      direction="column"
      align="center"
      justify="center"
      height="100vh"
      className="screen-auth-register"
    >
      <Flex p={45} direction="column" width={650} className="main-form-register">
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
            <div className="main-form-register__middle-name-row">
              <Input
                placeholder="Отчество"
                value={middleName}
                onChange={setMiddleName}
                disabled={withoutMiddleName}
                size="large"
                elevatePlaceholder
                clearable
                className="main-form-register__input main-form-register__middle-name-input"
              />
              <label
                htmlFor="register-without-middle-name"
                className="main-form-register__without-middle-name"
              >
                <Checkbox
                  id="register-without-middle-name"
                  type="checkbox"
                  checked={withoutMiddleName}
                  onChange={handleWithoutMiddleNameChange}
                />
                <Text typography="label-2-regular">Нет отчества</Text>
              </label>
            </div>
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
