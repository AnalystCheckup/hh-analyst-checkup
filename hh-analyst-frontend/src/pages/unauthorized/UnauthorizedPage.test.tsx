import { renderWithProviders, screen } from '@tests/render'

import { UnauthorizedPage } from './UnauthorizedPage'

function renderUnauthorizedPage() {
  return renderWithProviders(<UnauthorizedPage />)
}

describe('UnauthorizedPage', () => {
  it('рендерится все корректно', () => {
    renderUnauthorizedPage()

    expect(screen.getByText('Вы перешли не по авторизационной ссылке')).toBeInTheDocument()
    expect(screen.getByText('Проверьте ссылку и попробуйте снова')).toBeInTheDocument()
  })
})
