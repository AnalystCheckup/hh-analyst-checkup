import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'

import { FilterContent } from './FilterContent'

const props = {
  score: '',
  setScore: vi.fn(),
  setSelectedTypes: vi.fn(),
  setSelectedStatuses: vi.fn(),
}

function renderFilterContent() {
  return renderWithProviders(<FilterContent {...props} />)
}

describe('FilterContent', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('отображает все секции', () => {
    renderFilterContent()

    expect(screen.getByText('Тип')).toBeInTheDocument()
    expect(screen.getByText('Статус')).toBeInTheDocument()
    expect(screen.getByText('Балл')).toBeInTheDocument()
  })

  it('отображает типы задач', () => {
    renderFilterContent()

    expect(screen.getByText('Открытая')).toBeInTheDocument()
    expect(screen.getByText('Тестовое')).toBeInTheDocument()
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
})
