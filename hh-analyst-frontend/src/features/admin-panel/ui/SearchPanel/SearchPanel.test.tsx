import type * as MagritteUI from '@hh.ru/magritte-ui'
import userEvent from '@testing-library/user-event'
import { fireEvent, renderWithProviders, screen } from '@tests/render'
import { vi } from 'vitest'

import { SearchPanel, type SearchPanelProps } from './SearchPanel'

const defaultProps: SearchPanelProps = {
  query: '',
  onQueryChange: vi.fn(),
  onOpenFilters: vi.fn(),
  openCreateTaskModal: vi.fn(),
  activeFiltersCount: 0,
  onSearch: vi.fn(),
}

vi.mock('@hh.ru/magritte-ui', async () => {
  const actual = await vi.importActual<typeof MagritteUI>('@hh.ru/magritte-ui')

  return {
    ...actual,
    useBreakpoint: () => ({
      isMobile: false,
    }),
  }
})

const renderSearchPanel = (props: Partial<SearchPanelProps> = {}) => {
  return renderWithProviders(<SearchPanel {...defaultProps} {...props} />)
}

describe('SearchPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('отображает основные элементы', () => {
    renderSearchPanel()

    expect(screen.getByRole('button', { name: 'Создать задачу' })).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Фильтры',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Найти',
      }),
    ).toBeInTheDocument()
  })

  it('отображает переданное значение поиска', () => {
    renderSearchPanel({
      query: 'SQL-анализ',
    })

    expect(screen.getByDisplayValue('SQL-анализ')).toBeInTheDocument()
  })

  it('передаёт введённое значение в onQueryChange', async () => {
    const user = userEvent.setup()
    const onQueryChange = vi.fn()

    renderSearchPanel({ onQueryChange })

    await user.type(screen.getByLabelText('Название задачи'), 'SQL')

    expect(onQueryChange).toHaveBeenCalled()
  })

  it('скрывает кнопки создания и фильтров при фокусе на десктопе', () => {
    renderSearchPanel()

    const input = screen.getByLabelText('Название задачи')

    fireEvent.focus(input)

    expect(screen.queryByRole('button', { name: 'Создать задачу' })).not.toBeInTheDocument()

    expect(
      screen.queryByRole('button', {
        name: 'Фильтры',
      }),
    ).not.toBeInTheDocument()
  })

  it('возвращает кнопки после потери фокуса', () => {
    renderSearchPanel()

    const input = screen.getByLabelText('Название задачи')

    fireEvent.focus(input)
    fireEvent.blur(input)

    expect(screen.getByRole('button', { name: 'Создать задачу' })).toBeInTheDocument()

    expect(
      screen.getByRole('button', {
        name: 'Фильтры',
      }),
    ).toBeInTheDocument()
  })

  it('не скрывает кнопку поиска при фокусе', () => {
    renderSearchPanel()

    fireEvent.focus(screen.getByLabelText('Название задачи'))

    expect(
      screen.getByRole('button', {
        name: 'Найти',
      }),
    ).toBeInTheDocument()
  })

  it('не вызывает onOpenFilters без клика', () => {
    const onOpenFilters = vi.fn()

    renderSearchPanel({ onOpenFilters })

    expect(onOpenFilters).not.toHaveBeenCalled()
  })

  it('вызывает onOpenFilters при нажатии на кнопку фильтров', async () => {
    const user = userEvent.setup()
    const onOpenFilters = vi.fn()

    renderSearchPanel({ onOpenFilters })

    await user.click(
      screen.getByRole('button', {
        name: 'Фильтры',
      }),
    )

    expect(onOpenFilters).toHaveBeenCalledTimes(1)
  })

  it('открывает выбор типа задачи и передает выбранный тип', async () => {
    const user = userEvent.setup()
    const openCreateTaskModal = vi.fn()

    renderSearchPanel({ openCreateTaskModal })

    await user.click(screen.getByRole('button', { name: 'Создать задачу' }))

    expect(await screen.findByRole('button', { name: 'Открытая задача' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Тестовая задача' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Открытая задача' }))

    expect(openCreateTaskModal).toHaveBeenCalledWith('OPEN')
    expect(screen.queryByRole('button', { name: 'Открытая задача' })).not.toBeInTheDocument()
  })

  it('вызывает onOpenFilters на каждый клик', async () => {
    const user = userEvent.setup()
    const onOpenFilters = vi.fn()

    renderSearchPanel({ onOpenFilters })

    const filtersButton = screen.getByRole('button', {
      name: 'Фильтры',
    })

    await user.click(filtersButton)
    await user.click(filtersButton)
    await user.click(filtersButton)

    expect(onOpenFilters).toHaveBeenCalledTimes(3)
  })

  it('показывает количество активных фильтров', () => {
    renderSearchPanel({ activeFiltersCount: 3 })

    const filtersButton = screen.getByRole('button', { name: 'Фильтры' })
    const filtersCount = screen.getByText('3')

    expect(filtersCount).toBeInTheDocument()
    expect(filtersButton).not.toContainElement(filtersCount)
  })

  it('запускает поиск по кнопке', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()

    renderSearchPanel({ onSearch })

    await user.click(screen.getByRole('button', { name: 'Найти' }))

    expect(onSearch).toHaveBeenCalledTimes(1)
  })
})
