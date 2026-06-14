import { ErrorState } from '@/shared/ui/error-state'

export function UnauthorizedPage() {
  return (
    <ErrorState
      title="Вы перешли не по авторизационной ссылке"
      description="Проверьте ссылку и попробуйте снова"
    />
  )
}
