import { renderWithProviders, screen } from '@tests/render'
import { describe, expect, it } from 'vitest'

import { TasksSummaryCard } from './TasksSummaryCard'

describe('TasksSummaryCard', () => {
  it('показывает название программы и прогресс выполнения', () => {
    renderWithProviders(
      <TasksSummaryCard deadline="2026-07-11T23:59:00+03:00" completedCount={1} totalCount={3} />,
    )

    expect(screen.getByText('Отбор в школу аналитиков 2026')).toBeInTheDocument()
    expect(screen.getByText('1 из 3 добавлено')).toBeInTheDocument()
  })

  it('форматирует дедлайн в московском времени', () => {
    renderWithProviders(
      <TasksSummaryCard deadline="2026-07-11T20:59:00Z" completedCount={0} totalCount={1} />,
    )

    expect(screen.getByText('11 июля, 23:59 по МСК')).toBeInTheDocument()
  })

  it('показывает заглушку, если дедлайн неизвестен', () => {
    renderWithProviders(<TasksSummaryCard deadline={null} completedCount={0} totalCount={1} />)

    expect(screen.getByText('не определён')).toBeInTheDocument()
  })

  it('красит прогресс-бар зелёным, если все задания выполнены', () => {
    renderWithProviders(<TasksSummaryCard deadline={null} completedCount={3} totalCount={3} />)

    expect(screen.getByRole('progressbar').className).toMatch(/positive/i)
  })

  it('красит прогресс-бар красным, если выполнены не все задания', () => {
    renderWithProviders(<TasksSummaryCard deadline={null} completedCount={1} totalCount={3} />)

    expect(screen.getByRole('progressbar').className).toMatch(/negative/i)
  })

  it('красит прогресс-бар красным, если заданий нет вообще', () => {
    renderWithProviders(<TasksSummaryCard deadline={null} completedCount={0} totalCount={0} />)

    expect(screen.getByRole('progressbar').className).toMatch(/negative/i)
  })
})
