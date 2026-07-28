import { render, screen, within } from '@testing-library/react'

import { Markdown } from './Markdown'

describe('Markdown', () => {
  it('рендерит базовую markdown-разметку семантическими элементами', () => {
    render(
      <Markdown>
        {
          '# Заголовок\n\nАбзац с **важным** и `кодом`.\n\n- Первый\n- Второй\n\n1. Один\n2. Два\n\n> Цитата'
        }
      </Markdown>,
    )

    expect(screen.getByRole('heading', { level: 1, name: 'Заголовок' })).toBeInTheDocument()
    expect(screen.getByText('важным')).toHaveProperty('tagName', 'STRONG')
    expect(screen.getByText('кодом')).toHaveProperty('tagName', 'CODE')
    expect(screen.getAllByRole('list')).toHaveLength(2)
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getByRole('blockquote')).toHaveTextContent('Цитата')
  })

  it('поддерживает таблицы, task list, зачёркивание и автоссылки из GFM', () => {
    render(
      <Markdown>
        {
          '| Критерий | Баллы |\n| --- | ---: |\n| SQL | 5 |\n\n- [x] Проверено\n- [ ] Требует проверки\n\n~~Устарело~~\n\nhttps://example.com'
        }
      </Markdown>,
    )

    const table = screen.getByRole('table')

    expect(within(table).getByRole('columnheader', { name: 'Критерий' })).toBeInTheDocument()
    expect(within(table).getByRole('cell', { name: '5' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Таблица' })).toContainElement(table)

    const [checkedItem, uncheckedItem] = screen.getAllByRole('checkbox')

    expect(checkedItem).toBeChecked()
    expect(uncheckedItem).not.toBeChecked()
    expect(screen.getByText('Устарело')).toHaveProperty('tagName', 'DEL')
    expect(screen.getByRole('link', { name: 'https://example.com' })).toHaveAttribute(
      'href',
      'https://example.com',
    )
  })

  it('преобразует одиночный перенос строки в br', () => {
    render(<Markdown>{'Первая строка\nВторая строка'}</Markdown>)

    expect(screen.getByTestId('markdown-break')).toBeInTheDocument()
  })

  it('не исполняет HTML из markdown', () => {
    render(<Markdown>{'<script>alert("xss")</script>\n\n<strong>HTML</strong>'}</Markdown>)

    expect(screen.queryByText('alert("xss")')).not.toBeInTheDocument()
    expect(screen.getByText('<strong>HTML</strong>')).toHaveProperty('tagName', 'P')
  })

  it('добавляет переданный класс к корневому элементу', () => {
    render(
      <Markdown className="surface" role="region" aria-label="Markdown">
        Текст
      </Markdown>,
    )

    expect(screen.getByRole('region', { name: 'Markdown' })).toHaveClass('markdown', 'surface')
  })
})
