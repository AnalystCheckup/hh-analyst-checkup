import { render, screen } from '@testing-library/react'

import { adminSettingsInviteEmailHtmlFixture } from '../testing/fixtures'

import { AdminSettingsInviteEmailPreview } from './AdminSettingsInviteEmailPreview'

describe('AdminSettingsInviteEmailPreview', () => {
  it('изолированно отображает HTML письма', () => {
    render(
      <AdminSettingsInviteEmailPreview
        html={adminSettingsInviteEmailHtmlFixture}
        isLoading={false}
        error={null}
      />,
    )

    const preview = screen.getByTitle('Предпросмотр пригласительного письма')

    expect(preview).toHaveAttribute('srcdoc', adminSettingsInviteEmailHtmlFixture)
    expect(preview).toHaveAttribute('sandbox', 'allow-same-origin')
  })

  it('показывает отдельную ошибку загрузки предпросмотра', () => {
    render(
      <AdminSettingsInviteEmailPreview
        html=""
        isLoading={false}
        error="Не удалось загрузить предпросмотр письма"
      />,
    )

    expect(screen.getByText('Не удалось загрузить предпросмотр письма')).toBeInTheDocument()
  })
})
