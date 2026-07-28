import type * as ReactRouter from 'react-router'
import userEvent from '@testing-library/user-event'
import { createAnswerStatusHandler } from '@tests/msw/handlers'
import { server } from '@tests/msw/server'
import { renderWithProviders, screen } from '@tests/render'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { assignedCodeTaskFixture, assignedWrittenTaskFixture } from '../../testing/fixtures'

import { TasksBoard } from './TasksBoard'

import { store } from '@/app/store'
import { clearSession, setSessionUser } from '@/entities/session'

const mockNavigate = vi.fn()

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof ReactRouter>('react-router')

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

function statusesFor(entries: Record<string, 'DRAFT' | 'SUBMITTED'>) {
  server.use(createAnswerStatusHandler(entries))
}

describe('TasksBoard', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
    store.dispatch(
      setSessionUser({
        role: 'CANDIDATE',
        status: 'COMPLETED',
        firstName: 'Анна',
        lastName: 'Петрова',
        tokenExpiresAt: '2026-07-11T23:59:00+03:00',
      }),
    )
  })

  afterEach(() => {
    store.dispatch(clearSession())
  })

  it('отображает список назначенных заданий и дедлайн из сессии', async () => {
    renderWithProviders(<TasksBoard />)

    const writtenTitle = assignedWrittenTaskFixture.openTaskResponse.title

    expect(await screen.findByText(writtenTitle)).toBeInTheDocument()
    expect(screen.getByText(assignedCodeTaskFixture.openTaskResponse.title)).toBeInTheDocument()
    expect(screen.getByText('11 июля, 23:59 по МСК')).toBeInTheDocument()
  })

  it('показывает заглушку, если заданий нет', async () => {
    server.use(http.get('*/tasks/assigned', () => HttpResponse.json([])))

    renderWithProviders(<TasksBoard />)

    expect(await screen.findByText('Пока нет назначенных заданий.')).toBeInTheDocument()
  })

  it('переходит на страницу задания по клику', async () => {
    const user = userEvent.setup()

    renderWithProviders(<TasksBoard />)

    const [startButton] = await screen.findAllByRole('button', { name: /Начать/ })

    if (!startButton) {
      throw new Error('Не нашли кнопку «Начать»')
    }

    await user.click(startButton)

    expect(mockNavigate).toHaveBeenCalledWith(
      `/profile/tasks/${assignedWrittenTaskFixture.openTaskResponse.id.toString()}`,
    )
  })

  it('прячет кнопку «Отправить все задания», когда всё уже отправлено', async () => {
    statusesFor({
      [assignedWrittenTaskFixture.assignmentId.toString()]: 'SUBMITTED',
      [assignedCodeTaskFixture.assignmentId.toString()]: 'SUBMITTED',
    })

    renderWithProviders(<TasksBoard />)

    await screen.findByText(assignedWrittenTaskFixture.openTaskResponse.title)

    expect(screen.queryByRole('button', { name: 'Отправить все задания' })).not.toBeInTheDocument()
  })

  it('показывает предупреждение, отправляет неполный набор и доводит до успеха', async () => {
    const user = userEvent.setup()

    statusesFor({ [assignedWrittenTaskFixture.assignmentId.toString()]: 'DRAFT' })

    renderWithProviders(<TasksBoard />)

    await screen.findByText(assignedWrittenTaskFixture.openTaskResponse.title)

    await user.click(screen.getByRole('button', { name: 'Отправить все задания' }))

    expect(await screen.findByText('Выполнены не все задания!')).toBeInTheDocument()
    expect(screen.getByText(/Добавлено 1 из 2/)).toBeInTheDocument()

    statusesFor({ [assignedWrittenTaskFixture.assignmentId.toString()]: 'SUBMITTED' })

    await user.click(screen.getByRole('button', { name: 'Все равно отправить' }))

    expect(await screen.findByText('Готово! Ответы отправлены')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'В личный кабинет' }))

    expect(mockNavigate).toHaveBeenCalledWith('/profile')
  })

  it('показывает ошибку сервера при отправке и не закрывает диалог', async () => {
    const user = userEvent.setup()

    statusesFor({
      [assignedWrittenTaskFixture.assignmentId.toString()]: 'DRAFT',
      [assignedCodeTaskFixture.assignmentId.toString()]: 'DRAFT',
    })

    renderWithProviders(<TasksBoard />)

    await screen.findByText(assignedWrittenTaskFixture.openTaskResponse.title)

    await user.click(screen.getByRole('button', { name: 'Отправить все задания' }))
    expect(await screen.findByText('Отправить ответы?')).toBeInTheDocument()

    server.use(
      http.patch('*/openTasksAnswers/submit', () =>
        HttpResponse.json(
          {
            status: 409,
            error: 'Conflict',
            message: 'Нет черновиков для отправки',
            path: '',
            fieldErrors: [],
          },
          { status: 409 },
        ),
      ),
    )

    await user.click(screen.getByRole('button', { name: 'Отправить' }))

    expect(await screen.findByText('Нет черновиков для отправки')).toBeInTheDocument()
    expect(screen.queryByText('Готово! Ответы отправлены')).not.toBeInTheDocument()
  })
})
