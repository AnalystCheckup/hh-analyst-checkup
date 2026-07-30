import { renderWithProviders, screen } from '@tests/render'

import { publishedTask, uploadedTaskFileFixture } from '../../testing/fixtures'

import { TaskDetailsView } from './TaskDetailsView'

describe('TaskDetailsView', () => {
  it('показывает статичные данные задачи, markdown и файл для скачивания', () => {
    renderWithProviders(
      <TaskDetailsView
        task={publishedTask}
        files={[uploadedTaskFileFixture]}
        isFilesLoading={false}
        filesError={null}
      />,
    )

    expect(screen.getByText('SQL-анализ')).toBeInTheDocument()
    expect(screen.getByText('Скачайте файл и решите задачу.')).toBeInTheDocument()
    expect(screen.getByText('Макс. 100 баллов')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Проверка' })).toBeInTheDocument()
    expect(screen.getByText('Корректный SQL')).toBeInTheDocument()

    expect(screen.queryByText('Статус')).not.toBeInTheDocument()
    expect(screen.queryByText('Тип')).not.toBeInTheDocument()
    expect(screen.queryByText('Формат')).not.toBeInTheDocument()
    expect(screen.queryByText('Создана')).not.toBeInTheDocument()
    expect(screen.queryByText('Опубликована')).not.toBeInTheDocument()
    expect(screen.queryByText('Архивирована')).not.toBeInTheDocument()

    const downloadLink = screen.getByRole('link', { name: 'Скачать файл dataset.csv' })

    expect(downloadLink).toHaveAttribute('href', uploadedTaskFileFixture.url)
  })

  it('показывает пустое состояние файлов', () => {
    renderWithProviders(
      <TaskDetailsView task={publishedTask} files={[]} isFilesLoading={false} filesError={null} />,
    )

    expect(screen.getByText('К заданию не прикреплены файлы.')).toBeInTheDocument()
  })

  it('показывает ошибку загрузки файлов', () => {
    renderWithProviders(
      <TaskDetailsView
        task={publishedTask}
        files={[]}
        isFilesLoading={false}
        filesError="Не удалось загрузить файлы задания."
      />,
    )

    expect(screen.getByText('Не удалось загрузить файлы задания.')).toBeInTheDocument()
  })

  it('не показывает архивный статус внутри контента', () => {
    renderWithProviders(
      <TaskDetailsView
        task={{ ...publishedTask, status: 'ARCHIVED' }}
        files={[]}
        isFilesLoading={false}
        filesError={null}
      />,
    )

    expect(screen.queryByText('Архивирована')).not.toBeInTheDocument()
  })

  it('сохраняет переносы строк в условии задания', () => {
    renderWithProviders(
      <TaskDetailsView
        task={{ ...publishedTask, conditionText: 'Первая строка\n\nВторая строка' }}
        files={[]}
        isFilesLoading={false}
        filesError={null}
      />,
    )

    const condition = screen.getByLabelText('Текст условия задания')

    expect(condition).toHaveClass('task-details-view__text')
    expect(condition).toHaveTextContent('Первая строка Вторая строка')
  })

  it('выводит условие задания как Markdown и LaTeX', () => {
    renderWithProviders(
      <TaskDetailsView
        task={{
          ...publishedTask,
          conditionText: '## Условие\n\nФормула: $x^2 + y^2 = z^2$',
        }}
        files={[]}
        isFilesLoading={false}
        filesError={null}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Условие' })).toBeInTheDocument()
    expect(screen.getByText('x^2 + y^2 = z^2', { selector: '.katex annotation' })).toHaveProperty(
      'textContent',
      'x^2 + y^2 = z^2',
    )
  })
})
