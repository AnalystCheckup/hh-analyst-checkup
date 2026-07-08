import { formatDate, formatDateTime } from './date'

describe('date formatters', () => {
  it('форматирует дату без времени', () => {
    expect(formatDate('2026-06-28T10:43:36.169112Z')).toBe('28.06.2026')
  })

  it('форматирует дату и время с секундами', () => {
    expect(formatDateTime('2026-06-28T10:43:36.169112Z')).toBe('28.06.2026, 10:43:36')
  })

  it('возвращает дефис для пустой даты', () => {
    expect(formatDate(null)).toBe('-')
    expect(formatDateTime(null)).toBe('-')
  })
})
