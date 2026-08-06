import type * as ReactRouter from 'react-router'
import userEvent from '@testing-library/user-event'
import { server } from '@tests/msw/server'
import { renderWithProviders, screen, waitFor } from '@tests/render'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  assignedTestDetailFixture,
  multipleChoiceTaskFixture,
  singleChoiceTaskFixture,
  testIdFixture,
} from '../testing/fixtures'
import {
  getAssignedTestHandler,
  saveTestTaskAnswerHandler,
  submitTestHandler,
} from '../testing/handlers'

import { TestRun } from './TestRun'

const mockNavigate = vi.fn()

vi.mock('react-router', async () => {
  const actual = await vi.importActual<typeof ReactRouter>('react-router')

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

function renderTestRun() {
  return renderWithProviders(<TestRun testId={testIdFixture} />)
}

describe('TestRun', () => {
  beforeEach(() => {
    mockNavigate.mockReset()
    server.use(getAssignedTestHandler, saveTestTaskAnswerHandler, submitTestHandler)
  })

  it('показывает первый вопрос теста, счётчик и варианты ответа после загрузки', async () => {
    renderTestRun()

    expect(await screen.findByText(singleChoiceTaskFixture.testTask.title)).toBeInTheDocument()
    expect(screen.getByText('Вопрос 1 из 2')).toBeInTheDocument()

    singleChoiceTaskFixture.testTask.answerOptions.forEach((option) => {
      expect(screen.getByText(option.text)).toBeInTheDocument()
    })
  })

  it('выбор варианта отмечает его как выбранный', async () => {
    const user = userEvent.setup()
    renderTestRun()

    await screen.findByText(singleChoiceTaskFixture.testTask.title)

    const [, secondOption] = singleChoiceTaskFixture.testTask.answerOptions

    if (!secondOption) {
      throw new Error('singleChoiceTaskFixture has no second option')
    }

    await user.click(screen.getByText(secondOption.text))

    expect(screen.getByRole('radio', { name: secondOption.text })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })

  it('для вопроса с несколькими ответами позволяет выбрать сразу несколько вариантов', async () => {
    const user = userEvent.setup()
    renderTestRun()

    await screen.findByText(singleChoiceTaskFixture.testTask.title)
    await user.click(screen.getByRole('tab', { name: 'Вопрос 2' }))
    await screen.findByText(multipleChoiceTaskFixture.testTask.title)

    const [firstOption, secondOption] = multipleChoiceTaskFixture.testTask.answerOptions

    if (!firstOption || !secondOption) {
      throw new Error('multipleChoiceTaskFixture has less than 2 options')
    }

    await user.click(screen.getByText(firstOption.text))
    await user.click(screen.getByText(secondOption.text))

    expect(screen.getByRole('checkbox', { name: firstOption.text })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(screen.getByRole('checkbox', { name: secondOption.text })).toHaveAttribute(
      'aria-checked',
      'true',
    )
  })

  it('на последнем вопросе кнопка «Далее» становится «Отправить» и открывает диалог подтверждения', async () => {
    const user = userEvent.setup()
    renderTestRun()

    await screen.findByText(singleChoiceTaskFixture.testTask.title)
    await user.click(screen.getByRole('button', { name: 'Далее' }))

    expect(await screen.findByText(multipleChoiceTaskFixture.testTask.title)).toBeInTheDocument()
    expect(screen.getByText('Вопрос 2 из 2')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Отправить' }))

    expect(await screen.findByText('Отправить тест?')).toBeInTheDocument()
  })

  it('подтверждение отправки завершает тест и возвращает на доску заданий', async () => {
    const user = userEvent.setup()
    renderTestRun()

    await screen.findByText(singleChoiceTaskFixture.testTask.title)
    await user.click(screen.getByRole('button', { name: 'Далее' }))
    await screen.findByText(multipleChoiceTaskFixture.testTask.title)
    await user.click(screen.getByRole('button', { name: 'Отправить' }))
    await screen.findByText('Отправить тест?')

    const confirmButtons = screen.getAllByRole('button', { name: 'Отправить' })
    const confirmButton = confirmButtons.at(-1)

    if (!confirmButton) {
      throw new Error('Не найдена кнопка подтверждения отправки теста')
    }

    await user.click(confirmButton)

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/profile/tasks')
    })
  })

  it('отмена в диалоге закрывает его без отправки теста', async () => {
    const user = userEvent.setup()
    renderTestRun()

    await screen.findByText(singleChoiceTaskFixture.testTask.title)
    await user.click(screen.getByRole('button', { name: 'Далее' }))
    await screen.findByText(multipleChoiceTaskFixture.testTask.title)
    await user.click(screen.getByRole('button', { name: 'Отправить' }))
    await screen.findByText('Отправить тест?')

    await user.click(screen.getByRole('button', { name: 'Отмена' }))

    expect(screen.queryByText('Отправить тест?')).not.toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('если время теста истекло, показывает диалог об окончании времени и уводит на доску заданий', async () => {
    const user = userEvent.setup()

    server.use(
      http.get('*/tasks/assigned/test/:testId', () =>
        HttpResponse.json({
          ...assignedTestDetailFixture,
          expiresAt: new Date(Date.now() - 1000).toISOString(),
        }),
      ),
    )

    renderTestRun()

    expect(await screen.findByText('Время истекло')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'К заданиям' }))

    expect(mockNavigate).toHaveBeenCalledWith('/profile/tasks')
  })

  it('если тест не удалось загрузить, показывает сообщение об ошибке', async () => {
    server.use(
      http.get('*/tasks/assigned/test/:testId', () =>
        HttpResponse.json(
          {
            status: 500,
            error: 'Internal Server Error',
            message: 'Ошибка сервера',
            path: '',
            fieldErrors: [],
          },
          { status: 500 },
        ),
      ),
    )

    renderTestRun()

    expect(
      await screen.findByText('Не удалось загрузить тест. Попробуйте обновить страницу.'),
    ).toBeInTheDocument()
  })
})
