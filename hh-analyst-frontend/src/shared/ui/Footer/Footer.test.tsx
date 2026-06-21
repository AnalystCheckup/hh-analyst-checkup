import { renderWithProviders, screen } from '@tests/render'

import { Footer } from './Footer'

describe('Footer', () => {
  it('отображает текст о рекомендательных технологиях', () => {
    renderWithProviders(<Footer />)

    expect(screen.getByText(/На информационном ресурсе hh\.ru/i)).toBeInTheDocument()
  })

  it('содержит ссылку на информацию о рекомендательных технологиях', () => {
    renderWithProviders(<Footer />)

    const link = screen.getByRole('link', {
      name: 'url for recommendation',
    })

    expect(link).toHaveAttribute(
      'href',
      'https://hh.ru/article/recommendation_technologies?hhtmFrom=main',
    )
    expect(link).toHaveAttribute('target', '_blank')
  })

  it('отображает текущий год', () => {
    renderWithProviders(<Footer />)

    expect(
      screen.getByText(`© ${new Date().getFullYear().toString()} ООО «Хэдхантер»`),
    ).toBeInTheDocument()
  })

  it('отображает логотип hh', () => {
    renderWithProviders(<Footer />)

    expect(document.querySelector('[data-qa="icon"]')).toBeInTheDocument()
  })
})
