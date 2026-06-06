import { useNavigate } from 'react-router'

import { ErrorState } from '@/shared/ui/error-state'

export function ForbiddenPage() {
  const navigate = useNavigate()

  return (
    <ErrorState
      title="Доступ запрещён"
      description="У вас нет прав для просмотра этой страницы"
      actionLabel="Вернуться назад"
      onAction={() => void navigate(-1)}
    />
  )
}
