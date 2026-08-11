import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it, vi } from 'vitest'

import { codingAnswer, textAnswer } from '../testing/fixtures'

import { ReviewEditor } from './ReviewEditor'

import { toId } from '@/shared/types/ids'

const defaultProps = {
  score: '',
  comment: '',
  formError: 'Укажите целое число от 0 до 10',
  saveError: null,
  isSaving: false,
  isSaved: false,
  readOnly: false,
  aiReviewState: { status: 'empty' } as const,
  onScoreChange: vi.fn(),
  onCommentChange: vi.fn(),
  onSave: vi.fn(),
  onRequestAiReview: vi.fn(),
}

describe('ReviewEditor', () => {
  it('сохраняет переносы строк в условии задания', () => {
    renderWithProviders(
      <ReviewEditor
        {...defaultProps}
        answer={{ ...textAnswer, conditionText: 'Первая строка\n\nВторая строка' }}
      />,
    )

    const condition = screen.getByLabelText('Текст условия задания')

    expect(condition).toHaveClass('review-editor__condition')
    expect(condition).toHaveTextContent('Первая строка Вторая строка')
  })

  it('показывает приложенные файлы, даже если текст условия отсутствует', () => {
    renderWithProviders(
      <ReviewEditor {...defaultProps} answer={{ ...codingAnswer, conditionText: '' }} />,
    )

    expect(screen.getByLabelText('Скачать файл dataset.csv')).toBeInTheDocument()
    expect(screen.queryByText('Условие задания не указано')).not.toBeInTheDocument()
  })

  it('показывает кодинговый ответ отдельным файловым блоком', () => {
    renderWithProviders(<ReviewEditor {...defaultProps} answer={codingAnswer} />)

    expect(screen.getByText('SQL с кодом')).toBeInTheDocument()
    expect(screen.getByText('С кодом')).toBeInTheDocument()
    expect(screen.getByText('dataset.csv')).toBeInTheDocument()
    expect(screen.getByLabelText('Скачать файл dataset.csv')).toHaveAttribute(
      'href',
      '/files/dataset.csv',
    )
    expect(screen.getByText('Файлы ответа')).toBeInTheDocument()
    expect(screen.getByText('Объяснение решения')).toBeInTheDocument()
    expect(screen.getByText('Код решения')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'explanation.pdf' })).toHaveAttribute(
      'href',
      '/files/explanation.pdf',
    )
    expect(screen.getByRole('button', { name: 'solution.sql' })).toHaveAttribute(
      'href',
      '/files/solution.sql',
    )
    expect(screen.getByText('5 баллов за корректный SQL')).toBeInTheDocument()
  })

  it('показывает ответ без кодинга отдельным файловым блоком', () => {
    renderWithProviders(
      <ReviewEditor
        {...defaultProps}
        answer={textAnswer}
        score="4"
        comment="Хорошая структура ответа"
        formError={null}
      />,
    )

    expect(screen.getByText('Аналитика без кода')).toBeInTheDocument()
    expect(screen.getByText('Без кода')).toBeInTheDocument()
    expect(screen.getByText('Объяснение решения')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'analysis.pdf' })).toHaveAttribute(
      'href',
      '/files/analysis.pdf',
    )
    expect(screen.getByDisplayValue('4')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Хорошая структура ответа')).toBeInTheDocument()
    expect(screen.getByText('Последняя проверка')).toBeInTheDocument()
    expect(screen.getByText('Мария Иванова')).toBeInTheDocument()
    expect(screen.getByLabelText('Аватар Мария Иванова')).toBeInTheDocument()
    expect(
      screen.getByText('Последняя проверка').closest('.review-editor__reviewer'),
    ).not.toHaveClass('review-editor__reviewer--disabled')
  })

  it('определяет объяснение по PDF, а остальные файлы считает кодом', () => {
    const explanation = codingAnswer.files.find((file) => file.originalName === 'explanation.pdf')
    const code = codingAnswer.files.find((file) => file.originalName === 'solution.sql')

    if (!explanation || !code) {
      throw new Error('Тестовые файлы ответа не настроены')
    }

    renderWithProviders(
      <ReviewEditor
        {...defaultProps}
        answer={{
          ...codingAnswer,
          files: [
            code,
            { ...explanation, originalName: 'explanation.PDF' },
            {
              id: toId(404, 'File'),
              originalName: 'notebook.ipynb',
              uploadedAt: '2026-07-09T12:00:00Z',
              url: '/files/notebook.ipynb',
            },
          ],
        }}
      />,
    )

    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'explanation.PDF',
      'solution.sql',
      'notebook.ipynb',
      'Запросить AI-ревью',
      'Сохранить ревью',
    ])
  })

  it('показывает полученное AI-ревью без повторного запроса', () => {
    renderWithProviders(
      <ReviewEditor
        {...defaultProps}
        answer={textAnswer}
        score="4"
        comment="Хорошая структура ответа"
        formError={null}
        aiReviewState={{
          status: 'received',
          review: {
            verdict: 'OK',
            confidence: 'MEDIUM',
            suggestedScore: 4,
            maxScore: 5,
            summary: 'Ответ в целом корректный, стоит проверить выводы по данным.',
            criteria: [
              {
                name: 'Сделаны выводы',
                assessment: 'MET',
                evidence: 'Конверсия снизилась на этапе оплаты',
                comment: 'Кандидат указал проблемный этап.',
              },
            ],
            flags: ['ANSWER_INCOMPLETE'],
            truncatedFiles: ['analysis.pdf'],
          },
        }}
      />,
    )

    expect(
      screen.getByText('Ответ в целом корректный, стоит проверить выводы по данным.'),
    ).toBeInTheDocument()
    expect(screen.getByText('4 из 5')).toBeInTheDocument()
    expect(screen.getByText('Оценка AI')).toBeInTheDocument()
    expect(screen.queryByText('Нормальный ответ')).not.toBeInTheDocument()
    expect(screen.queryByText('Средняя уверенность')).not.toBeInTheDocument()
    expect(screen.getByText('Ответ неполный')).toBeInTheDocument()
    expect(screen.getByText('Сделаны выводы')).toBeInTheDocument()
    expect(screen.getByText('Конверсия снизилась на этапе оплаты')).toBeInTheDocument()
    expect(screen.getByText('Некоторые файлы обработаны не полностью')).toBeInTheDocument()
    expect(screen.getAllByText('analysis.pdf')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'AI-ревью' })).not.toBeInTheDocument()
  })

  it('скрывает предложенный AI-балл до ручного ревью', () => {
    renderWithProviders(
      <ReviewEditor
        {...defaultProps}
        answer={codingAnswer}
        aiReviewState={{
          status: 'received',
          review: {
            verdict: 'STRONG',
            confidence: 'HIGH',
            suggestedScore: 9,
            maxScore: 10,
            summary: 'Ответ сильный.',
            criteria: [],
            flags: [],
            truncatedFiles: [],
          },
        }}
      />,
    )

    expect(screen.getByText('Ответ сильный.')).toBeInTheDocument()
    expect(screen.queryByText('Сильный ответ')).not.toBeInTheDocument()
    expect(screen.queryByText('Высокая уверенность')).not.toBeInTheDocument()
    expect(screen.queryByText('9 из 10')).not.toBeInTheDocument()
  })

  it('показывает кнопку AI-ревью рядом с заголовком без нижнего блока до запроса', () => {
    renderWithProviders(<ReviewEditor {...defaultProps} answer={codingAnswer} />)

    expect(screen.getByRole('button', { name: 'Запросить AI-ревью' })).toBeInTheDocument()
    expect(
      screen.queryByText('Можно запросить предварительную проверку ответа.'),
    ).not.toBeInTheDocument()
  })

  it('показывает понятные состояния для отсутствующих данных и файлов', () => {
    renderWithProviders(
      <ReviewEditor
        {...defaultProps}
        answer={{
          ...codingAnswer,
          taskTitle: '',
          conditionText: '',
          markingScheme: '',
          taskFiles: [],
          files: [],
        }}
      />,
    )

    expect(screen.getByText('Задание без названия')).toBeInTheDocument()
    expect(screen.getByText('Условие задания не указано')).toBeInTheDocument()
    expect(screen.getByText('Схема оценивания не указана')).toBeInTheDocument()
    expect(screen.getByText('Нет файла с объяснением')).toBeInTheDocument()
    expect(screen.getByText('Нет файла с кодом')).toBeInTheDocument()
  })

  it('показывает fallback для ревьюера без имени и некорректной даты', () => {
    if (!textAnswer.review) {
      throw new Error('Тестовое ревью не настроено')
    }

    renderWithProviders(
      <ReviewEditor
        {...defaultProps}
        answer={{
          ...textAnswer,
          review: {
            ...textAnswer.review,
            reviewedAt: 'invalid-date',
            reviewer: {
              ...textAnswer.review.reviewer,
              firstName: null,
              lastName: null,
            },
          },
        }}
      />,
    )

    expect(screen.getByText('Администратор')).toBeInTheDocument()
    expect(screen.getByText('Время проверки не указано')).toBeInTheDocument()
  })

  it('не позволяет редактировать завершённое ревью', () => {
    renderWithProviders(
      <ReviewEditor
        {...defaultProps}
        answer={textAnswer}
        score="4"
        comment="Финальный комментарий"
        formError={null}
        readOnly
      />,
    )

    expect(screen.getByRole('spinbutton')).toBeDisabled()
    expect(screen.getByRole('textbox')).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Запросить AI-ревью' })).toBeDisabled()
    expect(screen.queryByText('Проверяем наличие AI-ревью')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Сохранить изменения' })).not.toBeInTheDocument()
    expect(screen.getByText('Редактирование закрыто')).toBeInTheDocument()
    expect(screen.getByText('Последняя проверка').closest('.review-editor__reviewer')).toHaveClass(
      'review-editor__reviewer--disabled',
    )
  })
})
