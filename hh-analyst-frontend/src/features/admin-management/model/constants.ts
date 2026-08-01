export const roleView = {
  ADMIN: 'Администратор',
  SUPER_ADMIN: 'Супер-администратор',
} as const

export const statusView = {
  COMPLETED: {
    style: 'positive',
    text: 'Активен',
  },
  INVITED: {
    style: 'neutral',
    text: 'Приглашен',
  },
  DISABLED: {
    style: 'negative',
    text: 'Отключен',
  },
} as const
