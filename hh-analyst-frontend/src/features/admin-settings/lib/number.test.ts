import { getNonNegativeInteger } from './number'

describe('getNonNegativeInteger', () => {
  it('возвращает целое неотрицательное число', () => {
    expect(getNonNegativeInteger('10')).toBe(10)
    expect(getNonNegativeInteger('0')).toBe(0)
  })

  it('возвращает null для отрицательного числа', () => {
    expect(getNonNegativeInteger('-1')).toBeNull()
  })

  it('возвращает null для дробного числа', () => {
    expect(getNonNegativeInteger('1.5')).toBeNull()
  })

  it('возвращает null для некорректного значения', () => {
    expect(getNonNegativeInteger('abc')).toBeNull()
    expect(getNonNegativeInteger('')).toBeNull()
  })

  it('возвращает null для числа с пробелами', () => {
    expect(getNonNegativeInteger(' 10 ')).toBeNull()
  })
})
