import { renderWithProviders, screen } from '@tests/render'

import { ErrorState } from './ErrorState'

type RenderErrorStateOptions = {
  title?: string
  description?: string
  actionLabel?: string
  onAction?: () => void
}

function renderErrorState({
  title = 'Страница не найдена',
  description = 'Проверьте адрес или вернитесь на главную страницу',
  actionLabel,
  onAction,
}: RenderErrorStateOptions = {}) {
  const props = {
    title,
    description,
  } as const satisfies Pick<Parameters<typeof ErrorState>[0], 'title' | 'description'>

  const optionalProps: Partial<RenderErrorStateOptions> = {}

  if (actionLabel) {
    optionalProps.actionLabel = actionLabel
  }

  if (onAction) {
    optionalProps.onAction = onAction
  }

  return renderWithProviders(<ErrorState {...props} {...optionalProps} />)
}

describe('ErrorState', () => {
  it('рендерит переданные заголовок и описание', () => {
    renderErrorState({
      title: 'Доступ запрещен',
      description: 'У вас нет прав для просмотра этой страницы',
    })

    expect(screen.getByRole('heading', { name: 'Доступ запрещен' })).toBeInTheDocument()
    expect(screen.getByText('У вас нет прав для просмотра этой страницы')).toBeInTheDocument()
  })

  it('рендерит действие, когда оно передано', () => {
    renderErrorState({ actionLabel: 'На главную' })

    expect(screen.getByRole('button', { name: 'На главную' })).toBeInTheDocument()
  })
})
