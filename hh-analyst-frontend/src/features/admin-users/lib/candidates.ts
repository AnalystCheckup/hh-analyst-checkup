export const getCandidateName = (firstName: string | null, lastName: string | null): string => {
  const name = [lastName, firstName].filter(Boolean).join(' ').trim()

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
    style: 'neutral',
    text: 'На рассмотрении',
  },
} as const
