import type * as ReactRouter from 'react-router'
import userEvent from '@testing-library/user-event'
import { server } from '@tests/msw/server'
import { renderWithProviders, screen, waitFor } from '@tests/render'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  answerFileFixture,
  assignedWrittenOpenTaskFixture,
  draftAnswerFixture,
  openTaskIdFixture,
  submittedAnswerFixture,
} from '../../testing/fixtures'

import { TaskDetailCard } from './TaskDetailCard'

const mockNavigate = vi.fn()

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof ReactRouter>('react-router')

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

function renderCard() {
  return renderWithProviders(<TaskDetailCard openTaskId={openTaskIdFixture} />)
}

describe('TaskDetailCard', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
  })

  it('показывает условие и файлы задания после загрузки', async () => {
    renderCard()

    expect(
      await screen.findByText(assignedWrittenOpenTaskFixture.openTaskResponse.title),
    ).toBeInTheDocument()
    expect(
      screen.getByText(assignedWrittenOpenTaskFixture.openTaskResponse.conditionText),
    ).toBeInTheDocument()

    const [material] = assignedWrittenOpenTaskFixture.openTaskResponse.files

    if (!material) {
      throw new Error('assignedWrittenOpenTaskFixture has no files')
    }

    expect(screen.getByText(material.originalName)).toBeInTheDocument()
  })

  it('кнопка «Сохранить» неактивна, пока нет изменений', async () => {
    renderCard()

    expect(
      await screen.findByText(assignedWrittenOpenTaskFixture.openTaskResponse.title),
    ).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Сохранить' })).toBeDisabled()
  })

  it('прикрепляет файл, сохраняет ответ и возвращается на доску заданий', async () => {
    const user = userEvent.setup()

    server.use(http.post('*/openTasksAnswers', () => HttpResponse.json(draftAnswerFixture)))

    renderCard()

    await screen.findByText(assignedWrittenOpenTaskFixture.openTaskResponse.title)

    const newFile = new File(['select 1'], 'solution.sql')
    await user.upload(screen.getByLabelText('Выбрать файлы: Прикрепить файл'), newFile)

    expect(screen.getByText('solution.sql')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/profile/tasks')
    })
  })

  it('показывает уже сохранённый файл и удаляет его целиком по кнопке «Сохранить»', async () => {
    const user = userEvent.setup()

    server.use(
      http.get('*/openTasksAnswers/assignment/:assignmentId', () =>
        HttpResponse.json(draftAnswerFixture),
      ),
      http.delete('*/openTasksAnswers/:answerId', () => new HttpResponse(null, { status: 204 })),
    )

    renderCard()

    await screen.findByText(answerFileFixture.originalName)

    await user.click(
      screen.getByRole('button', { name: `Удалить файл ${answerFileFixture.originalName}` }),
    )
    expect(screen.queryByText(answerFileFixture.originalName)).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/profile/tasks')
    })
  })

  it('в статусе SUBMITTED скрывает форму загрузки и кнопку «Сохранить»', async () => {
    server.use(
      http.get('*/openTasksAnswers/assignment/:assignmentId', () =>
        HttpResponse.json(submittedAnswerFixture),
      ),
    )

    renderCard()

    expect(
      await screen.findByText('Задание отправлено на проверку, изменить ответ уже нельзя.'),
    ).toBeInTheDocument()
    expect(screen.getByText(answerFileFixture.originalName)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Сохранить' })).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Выбрать файлы: Прикрепить файл')).not.toBeInTheDocument()
  })

  it('показывает ошибку сервера и не переходит на доску заданий', async () => {
    const user = userEvent.setup()

    server.use(
      http.post('*/openTasksAnswers', () =>
        HttpResponse.json(
          {
            status: 400,
            error: 'Bad Request',
            message: 'Ответ нельзя сохранить в текущем статусе.',
            path: '',
            fieldErrors: [],
          },
          { status: 400 },
        ),
      ),
    )

    renderCard()

    await screen.findByText(assignedWrittenOpenTaskFixture.openTaskResponse.title)

    const newFile = new File(['select 1'], 'solution.sql')
    await user.upload(screen.getByLabelText('Выбрать файлы: Прикрепить файл'), newFile)
    await user.click(screen.getByRole('button', { name: 'Сохранить' }))

    expect(
      await screen.findByText('Не удалось сохранить ответ. Попробуйте ещё раз.'),
    ).toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()
  })
})
