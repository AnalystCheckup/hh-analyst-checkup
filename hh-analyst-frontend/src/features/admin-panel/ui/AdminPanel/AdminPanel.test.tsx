import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'

import { tasksFixture, testTaskFixture } from '../../testing/fixtures'

import { AdminPanel } from './AdminPanel'

function renderAdminPanel(route = '/') {
  return renderWithProviders(<AdminPanel />, { route })
}

describe('AdminPanel', () => {
  it('восстанавливает тестовые фильтры из URL', async () => {
    renderAdminPanel(
      '/?type=mcq&title=SQL&status=PUBLISHED&sortDirection=DESC&maxScoreFrom=10&isMultiple=true',
    )

    expect(screen.getByRole('tab', { name: 'Тестовые задания' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByDisplayValue('SQL')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(await screen.findByText(testTaskFixture.title)).toBeInTheDocument()
  })

  it('по умолчанию выбирает открытые задания', () => {
    renderAdminPanel()

    expect(screen.getByRole('tab', { name: 'Открытые задания' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByRole('tab', { name: 'Тестовые задания' })).toHaveAttribute(
      'aria-selected',
      'false',
    )
  })

  it('переключает тип заданий', async () => {
    const user = userEvent.setup()

    renderAdminPanel()

    await user.click(screen.getByRole('tab', { name: 'Тестовые задания' }))

    expect(screen.getByRole('tab', { name: 'Тестовые задания' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(await screen.findByText(testTaskFixture.title)).toBeInTheDocument()
  })

  it('открывает черновик тестового задания в режиме редактирования', async () => {
    const user = userEvent.setup()

    renderAdminPanel('/?type=mcq')

    await user.click(await screen.findByText(testTaskFixture.title))

    expect(await screen.findByDisplayValue('INNER JOIN')).toBeInTheDocument()
    expect(screen.getByDisplayValue('GROUP BY')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Сохранить изменения' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Опубликовать' })).toBeInTheDocument()
  })

  it('сохраняет тестовый черновик и обновляет его в списке', async () => {
    const user = userEvent.setup()

    renderAdminPanel('/?type=mcq')

    await user.click(await screen.findByText(testTaskFixture.title))
    await user.click(
      await screen.findByRole('button', {
        name: 'Сохранить изменения',
      }),
    )

    expect(await screen.findByText('Продвинутый SQL')).toBeInTheDocument()
    expect(screen.queryByLabelText('close-test-task-details')).not.toBeInTheDocument()
  })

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

  it('показывает счетчик применённых фильтров', async () => {
    const user = userEvent.setup()

    renderAdminPanel()

    await user.click(screen.getByRole('button', { name: 'Фильтры' }))
    await user.click(screen.getByRole('radio', { name: 'С кодингом' }))
    await user.click(screen.getByRole('button', { name: 'Показать задачи' }))

    expect(screen.getByText('1')).toBeInTheDocument()
  })

  it('фильтрует тестовые задания по названию', async () => {
    const user = userEvent.setup()

    renderAdminPanel()

    await user.click(screen.getByRole('tab', { name: 'Тестовые задания' }))
    expect(await screen.findByText(testTaskFixture.title)).toBeInTheDocument()

    await user.type(screen.getByLabelText('Название задачи'), 'Python')
    await user.click(screen.getByRole('button', { name: 'Найти' }))

    expect(await screen.findByText('Задач пока нет')).toBeInTheDocument()
    expect(screen.queryByText(testTaskFixture.title)).not.toBeInTheDocument()
  })
})
