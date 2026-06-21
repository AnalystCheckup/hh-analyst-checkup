import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'

import { tasksFixture } from '../../testing/fixtures'

import { AdminPanel } from './AdminPanel'

function renderAdminPanel() {
  return renderWithProviders(<AdminPanel />)
}

describe('AdminPanel', () => {
  it('отображает поисковую панель', () => {
    renderAdminPanel()

    expect(screen.getByLabelText('Название задачи')).toBeInTheDocument()
  })

  it('отображает список задач из API', async () => {
    renderAdminPanel()

    const firstTask = tasksFixture[0]

    if (!firstTask) {
      throw new Error('tasksFixture is empty')
    }

    expect(await screen.findByText(firstTask.title)).toBeInTheDocument()
  })

  it('открывает модальное окно фильтров', async () => {
    const user = userEvent.setup()

    renderAdminPanel()

    await user.click(
      screen.getByRole('button', {
        name: 'Фильтры',
      }),
    )

    expect(await screen.findByLabelText('close-filters')).toBeInTheDocument()
  })

  it('закрывает модальное окно фильтров', async () => {
    const user = userEvent.setup()

    renderAdminPanel()

    await user.click(
      screen.getByRole('button', {
        name: 'Фильтры',
      }),
    )

    const closeButton = await screen.findByLabelText('close-filters')

    await user.click(closeButton)

    expect(screen.queryByLabelText('close-filters')).not.toBeInTheDocument()
  })
})
