export const getCandidateName = (
  firstName: string | null,
  lastName: string | null,
  middleName: string | null,
): string => {
  const name = [lastName, firstName, middleName]
    .map((namePart) => namePart?.trim())
    .filter(Boolean)
    .join(' ')

  return name || 'Еще не заполнено'
}

export const getInitials = (firstName: string | null, lastName: string | null): string => {
  const initials = [firstName, lastName]
    .filter(Boolean)
    .map((namePart) => namePart?.charAt(0))
    .join('')
    .toUpperCase()

  return initials || ''
}

export const selectionResultView = {
  PASS: {
    style: 'positive',
    text: 'Прошел',
  },
  REJECT: {
    style: 'negative',
    text: 'Отклонен',
  },
  PENDING: {
    style: 'accent',
    text: 'На рассмотрении',
  },
  NOT_SUBMITTED: {
    style: 'neutral',
    text: 'Не отправлено',
  },
} as const
