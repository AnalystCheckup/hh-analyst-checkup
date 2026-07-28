import { fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen } from '@tests/render'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { CandidatesFilters, type CandidatesFiltersProps } from './CandidateFilters'

const defaultProps: CandidatesFiltersProps = {
  status: undefined,
  sortBy: undefined,
  sortDirection: 'ASC' as const,
  ageFrom: undefined,
  ageTo: undefined,
  onStatusChange: vi.fn(),
  onSortChange: vi.fn(),
  onAgeChange: vi.fn(),
}

const renderCandidatesFilters = (props: Partial<typeof defaultProps> = {}) => {
  return renderWithProviders(<CandidatesFilters {...defaultProps} {...props} />)
}

describe('CandidatesFilters', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('отображает основные фильтры', () => {
    renderCandidatesFilters()

    expect(screen.getByRole('button', { name: /Статус: Все/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Сортировка: не выбрана/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Возраст: от 0 до 100' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Сбросить' })).not.toBeInTheDocument()
  })

  it('отображает выбранный статус', () => {
    renderCandidatesFilters({ status: 'PASS' })

    expect(screen.getByRole('button', { name: /Статус: Прошли/i })).toBeInTheDocument()
  })

  it('отображает выбранную сортировку по ФИО', () => {
    renderCandidatesFilters({
      sortBy: 'FULL_NAME',
      sortDirection: 'DESC',
    })

    expect(
      screen.getByRole('button', { name: /Сортировка: по фамилии, Я → А/i }),
    ).toBeInTheDocument()
  })

  it('отображает выбранную сортировку по баллам', () => {
    renderCandidatesFilters({
      sortBy: 'TOTAL_SCORE',
      sortDirection: 'DESC',
    })

    expect(
      screen.getByRole('button', { name: /Сортировка: по баллам, по убыванию/i }),
    ).toBeInTheDocument()
  })

  it('отображает выбранную сортировку по вузу', () => {
    renderCandidatesFilters({
      sortBy: 'UNIVERSITY',
      sortDirection: 'ASC',
    })

    expect(screen.getByRole('button', { name: /Сортировка: по вузу, А → Я/i })).toBeInTheDocument()
  })

  it('вызывает onStatusChange при выборе статуса PASS', async () => {
    const user = userEvent.setup()
    const onStatusChange = vi.fn()

    renderCandidatesFilters({ onStatusChange })

    await user.click(screen.getByRole('button', { name: /Статус/i }))
    await user.click(await screen.findByRole('button', { name: 'Прошли' }))

    expect(onStatusChange).toHaveBeenCalledWith('PASS')
  })

  it('вызывает onStatusChange при выборе статуса PENDING', async () => {
    const user = userEvent.setup()
    const onStatusChange = vi.fn()

    renderCandidatesFilters({ onStatusChange })

    await user.click(screen.getByRole('button', { name: /Статус/i }))
    await user.click(await screen.findByRole('button', { name: 'На рассмотрении' }))

    expect(onStatusChange).toHaveBeenCalledWith('PENDING')
  })

  it('вызывает onStatusChange с undefined при выборе "Все"', async () => {
    const user = userEvent.setup()
    const onStatusChange = vi.fn()

    renderCandidatesFilters({
      status: 'REJECT',
      onStatusChange,
    })

    await user.click(screen.getByRole('button', { name: /Статус/i }))
    await user.click(await screen.findByRole('button', { name: 'Все' }))

    expect(onStatusChange).toHaveBeenCalledWith(undefined)
  })

  it('вызывает onSortChange при выборе сортировки по ФИО', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()

    renderCandidatesFilters({ onSortChange })

    await user.click(screen.getByRole('button', { name: /Сортировка/i }))
    await user.click(await screen.findByRole('button', { name: 'по фамилии, Я → А' }))

    expect(onSortChange).toHaveBeenCalledWith('FULL_NAME', 'DESC')
  })

  it('вызывает onSortChange при выборе сортировки по баллам', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()

    renderCandidatesFilters({ onSortChange })

    await user.click(screen.getByRole('button', { name: /Сортировка/i }))
    await user.click(await screen.findByRole('button', { name: 'по баллам, по убыванию' }))

    expect(onSortChange).toHaveBeenCalledWith('TOTAL_SCORE', 'DESC')
  })

  it('вызывает onSortChange при выборе сортировки по вузу', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()

    renderCandidatesFilters({ onSortChange })

    await user.click(screen.getByRole('button', { name: /Сортировка/i }))
    await user.click(await screen.findByRole('button', { name: 'по вузу, А → Я' }))

    expect(onSortChange).toHaveBeenCalledWith('UNIVERSITY', 'ASC')
  })

  it('меняет обе границы возраста', async () => {
    const user = userEvent.setup()
    const onAgeChange = vi.fn()

    renderCandidatesFilters({ ageFrom: 18, ageTo: 30, onAgeChange })

    await user.click(screen.getByRole('button', { name: 'Возраст: от 18 до 30' }))

    fireEvent.change(screen.getByRole('slider', { name: 'Возраст от' }), {
      target: { value: '20' },
    })
    fireEvent.change(screen.getByRole('slider', { name: 'Возраст до' }), {
      target: { value: '28' },
    })

    expect(onAgeChange).toHaveBeenNthCalledWith(1, 20, 30)
    expect(onAgeChange).toHaveBeenNthCalledWith(2, 18, 28)
  })

  it('выключает сортировку при выборе "Отсутствует"', async () => {
    const user = userEvent.setup()
    const onSortChange = vi.fn()

    renderCandidatesFilters({
      sortBy: 'TOTAL_SCORE',
      sortDirection: 'DESC',
      onSortChange,
    })

    await user.click(screen.getByRole('button', { name: /Сортировка/i }))
    await user.click(await screen.findByRole('button', { name: 'Отсутствует' }))

    expect(onSortChange).toHaveBeenCalledWith(undefined, 'ASC')
  })
})
