import userEvent from '@testing-library/user-event'
import { server } from '@tests/msw/server'
import { renderWithProviders, screen, waitFor } from '@tests/render'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createSetSelectionResultHandler, setSelectionResultHandler } from '../../testing/handlers'

import { CandidateSelectionResult } from './CandidateSelectionResult'

import { toId } from '@/shared/types/ids'

const candidateId = toId(1, 'Candidate')
const anotherCandidateId = toId(10, 'Candidate')

describe('CandidateSelectionResult', () => {
  beforeEach(() => {
    server.use(setSelectionResultHandler)
  })

  it('отображает текущий статус', () => {
    renderWithProviders(
      <CandidateSelectionResult userId={candidateId} selectionResult="PASS" onChange={vi.fn()} />,
    )

    expect(screen.getByText('Прошел')).toBeInTheDocument()
  })

  it('отображает статус PENDING', () => {
    renderWithProviders(
      <CandidateSelectionResult
        userId={candidateId}
        selectionResult="PENDING"
        onChange={vi.fn()}
      />,
    )

    expect(screen.getByText('На рассмотрении')).toBeInTheDocument()
  })

  it('для NOT_SUBMITTED показывает статичный бейдж без возможности сменить статус', () => {
    renderWithProviders(
      <CandidateSelectionResult
        userId={candidateId}
        selectionResult="NOT_SUBMITTED"
        onChange={vi.fn()}
      />,
    )

    expect(screen.getByText('Не отправлено')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('вызывает onChange после успешного изменения статуса', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    renderWithProviders(
      <CandidateSelectionResult
        userId={anotherCandidateId}
        selectionResult="PENDING"
        onChange={onChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'На рассмотрении' }))
    await user.click(await screen.findByRole('button', { name: 'Прошел' }))

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith('PASS')
    })
  })

  it('не вызывает onChange, если запрос упал', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    server.use(createSetSelectionResultHandler({ status: 500 }))

    renderWithProviders(
      <CandidateSelectionResult
        userId={anotherCandidateId}
        selectionResult="PENDING"
        onChange={onChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'На рассмотрении' }))
    await user.click(await screen.findByRole('button', { name: 'Прошел' }))

    await waitFor(() => {
      expect(onChange).not.toHaveBeenCalled()
    })
  })

  it('не отправляет запрос, если выбран текущий статус', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const handler = vi.fn()

    server.use(
      createSetSelectionResultHandler({
        onRequest: handler,
      }),
    )

    renderWithProviders(
      <CandidateSelectionResult
        userId={anotherCandidateId}
        selectionResult="PASS"
        onChange={onChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Прошел' }))

    const passButtons = await screen.findAllByRole('button', {
      name: 'Прошел',
    })

    const actionButton = passButtons[1]

    if (!actionButton) {
      throw new Error('ActionList button not found')
    }

    await user.click(actionButton)

    expect(handler).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalledWith('PASS')
  })

  it('позволяет откатить PASS обратно на PENDING («На рассмотрении»)', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    renderWithProviders(
      <CandidateSelectionResult
        userId={anotherCandidateId}
        selectionResult="PASS"
        onChange={onChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Прошел' }))
    await user.click(await screen.findByRole('button', { name: 'На рассмотрении' }))

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith('PENDING')
    })
  })

  it('позволяет откатить REJECT обратно на PENDING («На рассмотрении»)', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()

    renderWithProviders(
      <CandidateSelectionResult
        userId={anotherCandidateId}
        selectionResult="REJECT"
        onChange={onChange}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Отклонен' }))
    await user.click(await screen.findByRole('button', { name: 'На рассмотрении' }))

    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith('PENDING')
    })
  })

  it('для NOT_SUBMITTED не предлагает откат на PENDING — статус вообще не кликабелен', () => {
    renderWithProviders(
      <CandidateSelectionResult
        userId={candidateId}
        selectionResult="NOT_SUBMITTED"
        onChange={vi.fn()}
      />,
    )

    expect(screen.getByText('Не отправлено')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })
})
