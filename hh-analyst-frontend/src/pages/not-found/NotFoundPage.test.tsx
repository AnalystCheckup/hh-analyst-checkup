import { renderWithProviders, screen } from '@tests/render'

import { NotFoundPage } from './NotFoundPage'

function renderNotFoundPage() {
  return renderWithProviders(<NotFoundPage />)
}

describe('NotFoundPage', () => {
  it('рендерится все корректно', () => {
    renderNotFoundPage()

    expect(screen.getByText('Страница не найдена')).toBeInTheDocument()
    expect(screen.getByText('Проверьте ссылку и попробуйте снова')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Вернуться на главную' })).toBeInTheDocument()
  })
})
