import { useMemo } from 'react'
import { Avatar, Box, Button, Flex, Input, Select, SelectEmptyHint, Text } from '@hh.ru/magritte-ui'
import { PenSquareOutlinedSize24 } from '@hh.ru/magritte-ui/icon'

import { useProfileCard } from '../model/useProfileCard'
import { type University, type UniversityOption } from '../types'

import { BirthDateInput } from './BirthDateInput'

import './ProfileCard.scss'

import { toId } from '@/shared/types/ids'

const createUniversitiesDataProvider = (universities: University[]) => {
  const dataProvider = (query: string) => {
    const normalizedQuery = query.trim().toLowerCase()

    const items = normalizedQuery
      ? universities
          .filter(({ name }) => name.toLowerCase().includes(normalizedQuery))
          .map(({ id, name }) => {
            const option: UniversityOption = {
              value: id.toString(),
              text: name,
            }

            return {
              value: option.value,
              data: option,
            }
          })
      : []

    const request = Promise.resolve([
      {
        type: 'cells' as const,
        items,
      },
    ])

    return Object.assign(request, {
      cancel: () => undefined,
    })
  }

  dataProvider.minCharsCount = 1

  return dataProvider
}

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
    universities,
    isUniversitiesLoading,
    draftUniversityId,
    setDraftUniversityId,
    error,
    saveError,
    isSaving,
    handleEditClick,
    handleSave,
    handleCancel,
  } = useProfileCard()

  const universitiesDataProvider = useMemo(
    () => createUniversitiesDataProvider(universities),
    [universities],
  )

  if (!user) {
    return null
  }

  let selectedUniversityOption: UniversityOption | undefined

  if (draftUniversityId) {
    const selectedUniversity = universities.find(({ id }) => id === draftUniversityId)

    if (selectedUniversity) {
      selectedUniversityOption = {
        value: selectedUniversity.id.toString(),
        text: selectedUniversity.name,
      }
    } else if (user.universityId === draftUniversityId && user.universityName) {
      selectedUniversityOption = {
        value: draftUniversityId.toString(),
        text: user.universityName,
      }
    }
  }

  const initials = `${(user.lastName ?? '').charAt(0)}${(user.firstName ?? '').charAt(0)}`
  const fullName = [user.lastName, user.firstName, user.middleName].filter(Boolean).join(' ')
  const formError = error ?? saveError

  return (
    <Flex direction="column" gap={20} className="profile-card">
      <Text typography="title-3-semibold" style="secondary">
        Профиль
      </Text>

      <Flex direction="column" align="stretch" gap={20}>
        <Avatar style="color-8" mode="letters" letters={initials} size={120} aria-label="avatar" />

        {isEditing ? (
          <Flex className="profile-card__fields" direction="column" gap={12}>
            {isNameLocked ? (
              <Box width="100%" className="profile-card__locked-name">
                <Text typography="title-3-semibold">{fullName}</Text>
              </Box>
            ) : (
              <>
                <Box width="100%">
                  <Input
                    value={draftLastName}
                    onChange={setDraftLastName}
                    placeholder="Фамилия"
                    size="large"
                    elevatePlaceholder
                    disabled={isSaving}
                  />
                </Box>

                <Box width="100%">
                  <Input
                    value={draftFirstName}
                    onChange={setDraftFirstName}
                    placeholder="Имя"
                    size="large"
                    elevatePlaceholder
                    disabled={isSaving}
                  />
                </Box>

                <Box width="100%">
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

            <Box width="100%">
              <BirthDateInput
                value={draftBirthDate}
                onChange={setDraftBirthDate}
                disabled={isSaving}
              />
            </Box>

            <Box width="100%">
              <Select<false, UniversityOption>
                type="radio"
                {...(selectedUniversityOption ? { value: selectedUniversityOption } : {})}
                searchable
                loading={isUniversitiesLoading}
                dataProvider={universitiesDataProvider}
                onChange={({ value }) => {
                  setDraftUniversityId(toId(Number(value), 'University'))
                }}
                emptyOptionsHint={
                  <SelectEmptyHint
                    type="init"
                    title="Найдите ВУЗ"
                    description="Начните вводить название университета"
                    titleElement="h3"
                  />
                }
                emptyOptionsSearchHint={
                  <SelectEmptyHint
                    type="emptySearch"
                    title="Ничего не найдено"
                    description="Попробуйте изменить поисковый запрос"
                    titleElement="h3"
                  />
                }
                triggerProps={{
                  label: 'ВУЗ',
                  size: 'large',
                  elevateLabel: true,
                  stretched: true,
                  disabled: isSaving,
                  'aria-label': 'ВУЗ',
                }}
              />
            </Box>

            {formError ? (
              <Box width="100%" aria-live="polite" className="profile-card__form-error">
                <Text style="negative">{formError}</Text>
              </Box>
            ) : null}
          </Flex>
        ) : (
          <Flex direction="column" gap={8}>
            <Text typography="title-3-semibold">{fullName}</Text>

            <Text typography="label-1-regular" style="secondary">
              Возраст: {user.age ?? 'не указан'}
            </Text>

            <Text typography="label-1-regular" style="secondary">
              ВУЗ: {user.universityName ?? 'не указан'}
            </Text>
          </Flex>
        )}

        {isEditing ? (
          <Flex gap={12} className="profile-card__actions">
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
          <Box>
            <Button
              mode="primary"
              size="medium"
              icon={<PenSquareOutlinedSize24 initialColor="contrast" />}
              onClick={handleEditClick}
            >
              Редактировать
            </Button>
          </Box>
        )}
      </Flex>
    </Flex>
  )
}
