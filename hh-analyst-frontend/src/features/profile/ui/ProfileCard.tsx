import { Avatar, Box, Button, Flex, Input, Text } from '@hh.ru/magritte-ui'
import { PenSquareOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { useProfileCard } from '../model/useProfileCard'

import { BirthDateInput } from './BirthDateInput'

import './ProfileCard.scss'

export function ProfileCard() {
  const {
    user,
    isEditing,
    isNameLocked,
    draftFirstName,
    setDraftFirstName,
    draftLastName,
    setDraftLastName,
    draftMiddleName,
    setDraftMiddleName,
    draftBirthDate,
    setDraftBirthDate,
    draftUniversity,
    setDraftUniversity,
    error,
    saveError,
    isSaving,
    handleEditClick,
    handleSave,
    handleCancel,
  } = useProfileCard()

  if (!user) {
    return null
  }

  const initials = `${(user.lastName ?? '').charAt(0)}${(user.firstName ?? '').charAt(0)}`
  const fullName = [user.lastName, user.firstName, user.middleName].filter(Boolean).join(' ')

  return (
    <Flex direction="column" gap={20} className="profile-card">
      <Text typography="title-3-semibold" style="secondary">
        Профиль
      </Text>
      <Flex direction="column" align="start" gap={20}>
        <Avatar style="color-8" mode="letters" letters={initials} size={120} aria-label="avatar" />

        {isEditing ? (
          <div className="profile-card__fields">
            {isNameLocked ? (
              <Box className="profile-card__locked-name">
                <Text typography="title-3-semibold">{fullName}</Text>
              </Box>
            ) : (
              <>
                <Box>
                  <Input
                    value={draftLastName}
                    onChange={setDraftLastName}
                    placeholder="Фамилия"
                    size="large"
                    elevatePlaceholder
                    disabled={isSaving}
                  />
                </Box>
                <Box>
                  <Input
                    value={draftFirstName}
                    onChange={setDraftFirstName}
                    placeholder="Имя"
                    size="large"
                    elevatePlaceholder
                    disabled={isSaving}
                  />
                </Box>
                <Box>
                  <Input
                    value={draftMiddleName}
                    onChange={setDraftMiddleName}
                    placeholder="Отчество"
                    size="large"
                    elevatePlaceholder
                    clearable
                    disabled={isSaving}
                  />
                </Box>
              </>
            )}
            <Box>
              <BirthDateInput
                value={draftBirthDate}
                onChange={setDraftBirthDate}
                disabled={isSaving}
              />
            </Box>
            <Box className="profile-card__university">
              <Input
                value={draftUniversity}
                onChange={setDraftUniversity}
                placeholder="Вуз"
                size="large"
                elevatePlaceholder
                clearable
                disabled={isSaving}
              />
            </Box>
            {(error ?? saveError) ? (
              <Box aria-live="polite" className="profile-card__form-error">
                <Text style="negative">{error ?? saveError}</Text>
              </Box>
            ) : null}
          </div>
        ) : (
          <Flex direction="column" gap={8}>
            <Text typography="title-3-semibold">{fullName}</Text>
            <Text typography="label-1-regular" style="secondary">
              Возраст: {user.age ?? 'не указан'}
            </Text>
            <Text typography="label-1-regular" style="secondary">
              Вуз: {user.university ?? 'не указан'}
            </Text>
          </Flex>
        )}

        {isEditing ? (
          <Flex gap={12}>
            <Button
              mode="primary"
              size="medium"
              loading={isSaving}
              disabled={isSaving}
              onClick={handleSave}
            >
              Сохранить
            </Button>
            <Button mode="secondary" size="medium" disabled={isSaving} onClick={handleCancel}>
              Отмена
            </Button>
          </Flex>
        ) : (
          <Button
            mode="primary"
            size="medium"
            icon={<PenSquareOutlinedSize24 initialColor="contrast" />}
            onClick={handleEditClick}
          >
            Редактировать
          </Button>
        )}
      </Flex>
    </Flex>
  )
}
