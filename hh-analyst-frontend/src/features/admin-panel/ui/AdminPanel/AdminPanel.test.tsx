import userEvent from '@testing-library/user-event'
import { server } from '@tests/msw/server'
import { renderWithProviders, screen, waitFor } from '@tests/render'
import { http, HttpResponse } from 'msw'
import { beforeEach, vi } from 'vitest'

import { taskFixture, tasksFixture, testTaskFixture } from '../../testing/fixtures'

import { AdminPanel } from './AdminPanel'

import { toId } from '@/shared/types/ids'

const { scrollToTopMock } = vi.hoisted(() => ({
  scrollToTopMock: vi.fn(),
}))

vi.mock('@/shared/lib/scrollToTop', () => ({
  scrollToTop: scrollToTopMock,
}))

function renderAdminPanel(route = '/') {
  return renderWithProviders(<AdminPanel />, { route })
}

const createTasks = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    ...taskFixture,
    id: toId(index + 1, 'Task'),
    title: `Задача ${String(index + 1)}`,
  }))

describe('AdminPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined)
  })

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

  it('показывает задачи из страницы query-параметра', async () => {
    server.use(http.get('*/admin/openTasks', () => HttpResponse.json(createTasks(11))))

    renderAdminPanel('/?page=2')

    expect(await screen.findByText('Задача 11')).toBeInTheDocument()
    expect(screen.queryByText('Задача 1')).not.toBeInTheDocument()
  })

  it('переключает страницу задач вперед', async () => {
    const user = userEvent.setup()

    server.use(http.get('*/admin/openTasks', () => HttpResponse.json(createTasks(11))))

    renderAdminPanel()

    expect(await screen.findByText('Задача 1')).toBeInTheDocument()
    expect(screen.queryByText('Задача 11')).not.toBeInTheDocument()

    const [nextPageButton] = screen.getAllByRole('button', {
      name: 'Следующая страница',
    })

    if (nextPageButton === undefined) {
      return
    }

    await user.click(nextPageButton)

    expect(await screen.findByText('Задача 11')).toBeInTheDocument()

    await waitFor(() => {
      expect(scrollToTopMock).toHaveBeenCalledTimes(1)
    })
  })

  it('сбрасывает страницу задач при поиске', async () => {
    const user = userEvent.setup()

    server.use(http.get('*/admin/openTasks', () => HttpResponse.json(createTasks(11))))

    renderAdminPanel('/?page=2')

    expect(await screen.findByText('Задача 11')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Найти' }))

    expect(await screen.findByText('Задача 1')).toBeInTheDocument()
    expect(screen.queryByText('Задача 11')).not.toBeInTheDocument()
  })
})
