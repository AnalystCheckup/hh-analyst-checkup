import { useState } from 'react'
import { Avatar, Box, Button, Flex, Input, Text } from '@hh.ru/magritte-ui'

import EditIcon from '@shared/assets/edit_icon.svg'

import './ProfileCard.scss'

const MOCK_USER = {
  firstName: 'Иван',
  lastName: 'Иванов',
}

export function ProfileCard() {
  const [isEditing, setIsEditing] = useState(false)
  const [firstName, setFirstName] = useState(MOCK_USER.firstName)
  const [lastName, setLastName] = useState(MOCK_USER.lastName)

  const [draftFirstName, setDraftFirstName] = useState(firstName)
  const [draftLastName, setDraftLastName] = useState(lastName)

  const [firstNameError, setFirstNameError] = useState(false)
  const [lastNameError, setLastNameError] = useState(false)

  const initials = `${lastName.charAt(0)}${firstName.charAt(0)}`
  const fullName = [lastName, firstName].join(' ')

  const handleEditClick = () => {
    setDraftFirstName(firstName)
    setDraftLastName(lastName)
    setFirstNameError(false)
    setLastNameError(false)
    setIsEditing(true)
  }

  const handleSave = () => {
    const isFirstNameEmpty = draftFirstName.trim() === ''
    const isLastNameEmpty = draftLastName.trim() === ''

    setFirstNameError(isFirstNameEmpty)
    setLastNameError(isLastNameEmpty)

    if (isFirstNameEmpty || isLastNameEmpty) {
      return
    }

    setFirstName(draftFirstName.trim())
    setLastName(draftLastName.trim())
    setIsEditing(false)
  }

  const handleCancel = () => {
    setIsEditing(false)
  }

  return (
    <Flex direction="column" gap={20} className="profile-card">
      <Text typography="title-3-semibold" style="secondary">
        Профиль
      </Text>
      <Flex direction="column" align="start" gap={20}>
        <Avatar style="color-8" mode="letters" letters={initials} size={120} aria-label="avatar" />

        {isEditing ? (
          <Flex direction="column" gap={12} className="profile-card__fields">
            <Box style={{ width: '230px' }}>
              <Input
                value={draftLastName}
                onChange={(value) => {
                  setDraftLastName(value)
                  setLastNameError(false)
                }}
                placeholder="Фамилия"
                size="large"
                invalid={lastNameError}
                errorMessage="Введите фамилию"
                elevatePlaceholder
              />
            </Box>
            <Box style={{ width: '230px' }}>
              <Input
                value={draftFirstName}
                onChange={(value) => {
                  setDraftFirstName(value)
                  setFirstNameError(false)
                }}
                placeholder="Имя"
                size="large"
                invalid={firstNameError}
                errorMessage="Введите имя"
                elevatePlaceholder
              />
            </Box>
          </Flex>
        ) : (
          <Text typography="title-3-semibold">{fullName}</Text>
        )}

        {isEditing ? (
          <Flex gap={12}>
            <Button mode="primary" size="medium" onClick={handleSave}>
              Сохранить
            </Button>
            <Button mode="secondary" size="medium" onClick={handleCancel}>
              Отмена
            </Button>
          </Flex>
        ) : (
          <Button
            mode="primary"
            size="medium"
            icon={
              <img
                src={EditIcon}
                alt=""
                width={24}
                height={24}
                style={{ filter: 'brightness(0) invert(1)' }}
              />
            }
            onClick={handleEditClick}
          >
            Редактировать
          </Button>
        )}
      </Flex>
    </Flex>
  )
}
