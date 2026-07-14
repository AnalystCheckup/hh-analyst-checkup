import { Avatar, Box, Button, Flex, Input, Text } from '@hh.ru/magritte-ui'

import { useAdminProfile } from '../model/useAdminProfile'

import './AdminProfile.scss'

export function AdminProfile() {
  const profile = useAdminProfile()
  const initials = `${profile.user?.lastName?.charAt(0) ?? ''}${profile.user?.firstName?.charAt(0) ?? ''}`

  return (
    <main className="admin-profile">
      <Flex direction="column" gap={8} className="admin-profile__heading">
        <Text typography="title-2-semibold">Профиль администратора</Text>
      </Flex>

      <div className="admin-profile__content">
        <Flex direction="column" gap={20} className="admin-profile__identity" grow={0}>
          <Avatar
            style="color-8"
            mode="letters"
            letters={initials || 'A'}
            size={120}
            aria-label="Аватар администратора"
          />
          <Box>
            <Text typography="title-3-semibold">
              {[profile.user?.firstName, profile.user?.lastName].filter(Boolean).join(' ') ||
                'Администратор'}
            </Text>
            <Text style="secondary">Администратор отбора</Text>
          </Box>
        </Flex>

        <Flex direction="column" gap={28} className="admin-profile__form">
          <Flex direction="column" gap={16}>
            <Box>
              <Text typography="title-4-semibold">Личные данные</Text>
            </Box>
            <Flex direction={{ xs: 'column', m: 'row' }} gap={12}>
              <Input
                value={profile.firstName}
                onChange={profile.setFirstName}
                placeholder="Имя"
                elevatePlaceholder
                size="large"
                disabled={profile.isSaving}
              />
              <Input
                value={profile.lastName}
                onChange={profile.setLastName}
                placeholder="Фамилия"
                elevatePlaceholder
                size="large"
                disabled={profile.isSaving}
              />
            </Flex>
          </Flex>

          <Box className="admin-profile__divider" />

          <Flex direction="column" gap={8}>
            <Box>
              <Text typography="title-4-semibold">Пароль</Text>
              <Text style="secondary">Оставьте поля пустыми, если не хотите менять пароль</Text>
            </Box>
            <Input
              type="password"
              value={profile.password}
              onChange={profile.setPassword}
              placeholder="Новый пароль"
              elevatePlaceholder
              size="large"
              disabled={profile.isSaving}
              autoComplete="new-password"
            />
            <Input
              type="password"
              value={profile.passwordConfirmation}
              onChange={profile.setPasswordConfirmation}
              placeholder="Повторите пароль"
              elevatePlaceholder
              size="large"
              disabled={profile.isSaving}
              autoComplete="new-password"
            />
            <Text typography="label-2-regular" style="secondary">
              8–64 символа, латинские строчные и заглавные буквы, минимум одна цифра
            </Text>
          </Flex>

          <Box height={25}>
            {profile.error ? (
              <Text style="negative">{profile.error}</Text>
            ) : profile.success ? (
              <Text style="positive">{profile.success}</Text>
            ) : null}
          </Box>

          <Flex justify="end">
            <Button
              mode="primary"
              size="large"
              loading={profile.isSaving}
              disabled={profile.isSaving}
              onClick={profile.save}
            >
              Сохранить изменения
            </Button>
          </Flex>
        </Flex>
      </div>
    </main>
  )
}
