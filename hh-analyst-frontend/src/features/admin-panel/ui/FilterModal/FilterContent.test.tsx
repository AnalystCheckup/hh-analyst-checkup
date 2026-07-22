import type { ComponentProps } from 'react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'

import { FilterContent } from './FilterContent'

const props = {
  score: '',
  setScore: vi.fn(),
  status: undefined,
  setStatus: vi.fn(),
  sortDirection: undefined,
  setSortDirection: vi.fn(),
  taskType: 'OPEN' as const,
  taskOption: undefined,
  setTaskOption: vi.fn(),
}

function renderFilterContent(overrides: Partial<ComponentProps<typeof FilterContent>> = {}) {
  return renderWithProviders(<FilterContent {...props} {...overrides} />)
}

describe('FilterContent', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('отображает все секции', () => {
    renderFilterContent()

    expect(screen.getByText('Статус')).toBeInTheDocument()
    expect(screen.getByText('Балл')).toBeInTheDocument()
    expect(screen.getByText('Сортировка')).toBeInTheDocument()
    expect(screen.getByText('Наличие кодинга')).toBeInTheDocument()
  })

  it('отображает фильтры открытых задач', () => {
    renderFilterContent()

    expect(screen.getByText('Без кодинга')).toBeInTheDocument()
    expect(screen.getByText('С кодингом')).toBeInTheDocument()
    expect(screen.queryByText('Один ответ')).not.toBeInTheDocument()
  })

  it('отображает фильтры тестовых задач', () => {
    renderFilterContent({ taskType: 'MCQ' })

    expect(screen.getByText('Количество ответов')).toBeInTheDocument()
    expect(screen.getByText('Один ответ')).toBeInTheDocument()
    expect(screen.getByText('Несколько ответов')).toBeInTheDocument()
    expect(screen.queryByText('С кодингом')).not.toBeInTheDocument()
  })

  it('отображает статусы задач', () => {
    renderFilterContent()

    expect(screen.getByText('Черновик')).toBeInTheDocument()
    expect(screen.getByText('Опубликована')).toBeInTheDocument()
    expect(screen.getByText('Архив')).toBeInTheDocument()
  })

  it('вызывает setScore при вводе значения', async () => {
    const user = userEvent.setup()

    renderFilterContent()

    const input = screen.getByLabelText('От')

    await user.type(input, '100')

    expect(props.setScore).toHaveBeenCalled()
  })

  it('выбирает статус', async () => {
    const user = userEvent.setup()

    renderFilterContent()

    await user.click(screen.getByText('Опубликована'))

    expect(props.setStatus).toHaveBeenCalledWith('PUBLISHED')
  })

  it('выбирает направление сортировки', async () => {
    const user = userEvent.setup()

    renderFilterContent()

    await user.click(screen.getByText('Сначала новые'))

    expect(props.setSortDirection).toHaveBeenCalledWith('DESC')
  })
})
