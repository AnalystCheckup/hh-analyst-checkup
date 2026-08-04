import type { ChangeEvent } from 'react'
import { Box, Button, Checkbox, Flex, Input, Text, useBreakpoint } from '@hh.ru/magritte-ui'

import Logo from '@shared/assets/hh-logo-red.svg'

import { useRegisterForm } from '../model/useRegisterForm'

import { RegisterNameConfirmDialog } from './RegisterNameConfirmDialog'

import './RegisterForm.scss'

export function RegisterForm() {
  const {
    error,
    confirmationValues,
    isSubmitting,
    name,
    setName,
    surname,
    setSurname,
    middleName,
    setMiddleName,
    submit,
    confirmSubmit,
    cancelSubmit,
    withoutMiddleName,
    setWithoutMiddleName,
  } = useRegisterForm()

  const isMobile = useBreakpoint().isMobile

  const handleSubmit = () => {
    submit()
  }

  const handleWithoutMiddleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    const checked = event.target.checked
    setWithoutMiddleName(checked)

    if (checked) {
      setMiddleName('')
    }
  }

  return (
    <Box className="screen-auth-register">
      <Box className="screen-auth-register__content">
        <Flex direction="column" className="main-form-register">
          <img src={Logo} alt="logo-hh" />
          <h1>
            <Text
              typography={isMobile ? 'title-3-semibold' : 'title-2-semibold'}
              className="main-form-register__title"
            >
              Регистрация
            </Text>
          </h1>
          <Flex direction="column" className="main-form-register__body">
            <Flex direction="column" className="main-form-register__fields" gap={12}>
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
      </Box>
      <Box className="screen-auth-register__footer">
        <Text>© {new Date().getFullYear()} ООО «Хэдхантер»</Text>
      </Box>
      <RegisterNameConfirmDialog
        values={confirmationValues}
        isSubmitting={isSubmitting}
        onConfirm={confirmSubmit}
        onCancel={cancelSubmit}
      />
    </Box>
  )
}
