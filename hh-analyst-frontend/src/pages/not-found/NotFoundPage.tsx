import { useNavigate } from 'react-router'

import { ErrorState } from '@/shared/ui/error-state'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <ErrorState
      title="Страница не найдена"
      description="Проверьте ссылку и попробуйте снова"
      actionLabel="Вернуться на главную"
      onAction={() => void navigate('/')}
    />
  )
}
