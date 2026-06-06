import { renderWithProviders, screen } from '@tests/render'

import { ForbiddenPage } from './ForbiddenPage'

function renderForbiddenPage() {
  return renderWithProviders(<ForbiddenPage />)
}
describe('ForbiddenPage', () => {
  it('рендерится все корректно', () => {
    renderForbiddenPage()

    expect(screen.getByText('Доступ запрещён')).toBeInTheDocument()
    expect(screen.getByText('У вас нет прав для просмотра этой страницы')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Вернуться назад' })).toBeInTheDocument()
  })
})
