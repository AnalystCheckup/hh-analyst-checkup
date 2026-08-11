import { getDeadlineParts, toDateTimeInputValue, toDateTimeLocalValue, toIsoDateTime } from './date'

describe('date helpers', () => {
  it('форматирует ISO дату для локального поля', () => {
    const localDate = new Date(2026, 5, 28, 10, 43, 36, 169)

    expect(toDateTimeLocalValue(localDate.toISOString())).toBe('28.06.2026, 10:43')
  })

  it('возвращает пустую строку для пустой или некорректной даты', () => {
    expect(toDateTimeLocalValue('')).toBe('')
    expect(toDateTimeLocalValue('invalid-date')).toBe('')
  })

  it('форматирует дату и время для input', () => {
    const date = new Date(2026, 5, 28)

    expect(toDateTimeInputValue(date, '10', '43')).toBe('28.06.2026, 10:43')
  })

  it('разбирает deadline на дату, часы и минуты', () => {
    const result = getDeadlineParts('28.06.2026, 10:43')

    expect(result.date).not.toBeNull()
    expect(result.date?.getFullYear()).toBe(2026)
    expect(result.date?.getMonth()).toBe(5)
    expect(result.date?.getDate()).toBe(28)
    expect(result.hours).toBe('10')
    expect(result.minutes).toBe('43')
  })

  it('возвращает значения по умолчанию для некорректного deadline', () => {
    expect(getDeadlineParts('invalid')).toEqual({
      date: null,
      hours: '23',
      minutes: '59',
    })
  })

  it('возвращает null для несуществующей даты в deadline', () => {
    expect(getDeadlineParts('31.02.2026, 10:43')).toEqual({
      date: null,
      hours: '10',
      minutes: '43',
    })
  })

  it('преобразует локальную дату в ISO', () => {
    const result = toIsoDateTime('28.06.2026, 10:43')

    expect(result).toBe(new Date(2026, 5, 28, 10, 43).toISOString())
  })

  it('возвращает null для некорректной даты', () => {
    expect(toIsoDateTime('invalid')).toBeNull()
    expect(toIsoDateTime('31.02.2026, 10:43')).toBeNull()
  })
})
