import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from '@tests/render'

import type { OpenTaskFormValues } from '../../../model/openTaskTypes'

import { TaskContentStep } from './TaskContentStep'

const values: OpenTaskFormValues = {
  taskType: 'OPEN',
  title: 'Тестовая задача',
  conditionText: '# Заголовок\n\nФормула: $x^2 + y^2 = z^2$',
  withCoding: false,
  maxScore: '100',
  markingScheme: 'Схема оценки',
  files: [],
}

const createRect = (top: number, height: number): DOMRect => ({
  x: 0,
  y: top,
  top,
  bottom: top + height,
  left: 0,
  right: 520,
  width: 520,
  height,
  toJSON: () => ({}),
})

describe('TaskContentStep', () => {
  it('по умолчанию показывает редактор с исходным текстом', () => {
    renderWithProviders(<TaskContentStep values={values} errors={{}} onChange={vi.fn()} />)

    expect(screen.getByRole('textbox')).toHaveValue(values.conditionText)
    expect(screen.queryByRole('heading', { name: 'Заголовок' })).not.toBeInTheDocument()
  })

  it('переключается на предпросмотр Markdown и LaTeX и обратно', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TaskContentStep values={values} errors={{}} onChange={vi.fn()} />)

    await user.click(screen.getByRole('tab', { name: 'Предпросмотр' }))

    expect(screen.getByRole('heading', { name: 'Заголовок' })).toBeInTheDocument()
    expect(screen.getByText('x^2 + y^2 = z^2', { selector: '.katex annotation' })).toHaveProperty(
      'textContent',
      'x^2 + y^2 = z^2',
    )

    await user.click(screen.getByRole('tab', { name: 'Редактирование' }))

    expect(screen.getByRole('textbox')).toHaveValue(values.conditionText)
  })

  it('показывает пустое состояние в режиме предпросмотра без условия', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <TaskContentStep
        values={{ ...values, conditionText: '   ' }}
        errors={{}}
        onChange={vi.fn()}
      />,
    )

    await user.click(screen.getByRole('tab', { name: 'Предпросмотр' }))

    expect(screen.getByText('Здесь появится отформатированное условие задачи')).toBeInTheDocument()
  })

  it('показывает в предпросмотре введённое условие', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    const { rerender } = renderWithProviders(
      <TaskContentStep values={{ ...values, conditionText: '' }} errors={{}} onChange={onChange} />,
    )

    await user.type(screen.getByRole('textbox'), '# Новое')

    rerender(
      <TaskContentStep
        values={{ ...values, conditionText: '# Новое' }}
        errors={{}}
        onChange={onChange}
      />,
    )
    await user.click(screen.getByRole('tab', { name: 'Предпросмотр' }))

    expect(screen.getByRole('heading', { name: 'Новое' })).toBeInTheDocument()
  })

  it('сохраняет относительную позицию прокрутки при переключении режима', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <div data-testid="scroll-container" style={{ height: 400, overflowY: 'auto' }}>
        <TaskContentStep values={values} errors={{}} onChange={vi.fn()} />
      </div>,
    )

    const scrollContainer = screen.getByTestId('scroll-container')
    const content = screen.getByTestId('task-markdown-editor-content')

    Object.defineProperties(scrollContainer, {
      clientHeight: { value: 400 },
      scrollHeight: { value: 2000 },
      scrollTop: { value: 400, writable: true },
    })
    vi.spyOn(scrollContainer, 'getBoundingClientRect').mockReturnValue(createRect(0, 400))
    vi.spyOn(content, 'getBoundingClientRect')
      .mockReturnValueOnce(createRect(-400, 1000))
      .mockReturnValue(createRect(-400, 2000))

    await user.click(screen.getByRole('tab', { name: 'Предпросмотр' }))

    await waitFor(() => {
      expect(scrollContainer.scrollTop).toBe(800)
    })
  })

  it('не меняет прокрутку при переключении режима с пустым условием', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <div data-testid="scroll-container" style={{ height: 400, overflowY: 'auto' }}>
        <TaskContentStep
          values={{ ...values, conditionText: '   ' }}
          errors={{}}
          onChange={vi.fn()}
        />
      </div>,
    )

    const scrollContainer = screen.getByTestId('scroll-container')
    const content = screen.getByTestId('task-markdown-editor-content')

    Object.defineProperties(scrollContainer, {
      clientHeight: { value: 400 },
      scrollHeight: { value: 2000 },
      scrollTop: { value: 400, writable: true },
    })
    vi.spyOn(scrollContainer, 'getBoundingClientRect').mockReturnValue(createRect(0, 400))
    vi.spyOn(content, 'getBoundingClientRect').mockReturnValue(createRect(-400, 1000))

    await user.click(screen.getByRole('tab', { name: 'Предпросмотр' }))

    await waitFor(() => {
      expect(scrollContainer.scrollTop).toBe(400)
    })
  })

  it('не меняет прокрутку, пока содержимое не пересекло закреплённые вкладки', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <div data-testid="scroll-container" style={{ height: 400, overflowY: 'auto' }}>
        <TaskContentStep values={values} errors={{}} onChange={vi.fn()} />
      </div>,
    )

    const scrollContainer = screen.getByTestId('scroll-container')
    const content = screen.getByTestId('task-markdown-editor-content')

    Object.defineProperties(scrollContainer, {
      clientHeight: { value: 400 },
      scrollHeight: { value: 2000 },
      scrollTop: { value: 400, writable: true },
    })
    vi.spyOn(scrollContainer, 'getBoundingClientRect').mockReturnValue(createRect(0, 400))
    vi.spyOn(content, 'getBoundingClientRect').mockReturnValue(createRect(100, 1000))

    await user.click(screen.getByRole('tab', { name: 'Предпросмотр' }))

    await waitFor(() => {
      expect(scrollContainer.scrollTop).toBe(400)
    })
  })
})
