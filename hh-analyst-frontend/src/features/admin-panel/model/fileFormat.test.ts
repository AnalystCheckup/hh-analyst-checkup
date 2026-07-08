import { formatFileSize } from './fileFormat'

describe('formatFileSize', () => {
  it('показывает байты без дробной части', () => {
    expect(formatFileSize(512)).toBe('512 Б')
  })

  it('показывает килобайты с одной цифрой после точки', () => {
    expect(formatFileSize(1536)).toBe('1.5 КБ')
  })

  it('показывает мегабайты с одной цифрой после точки', () => {
    expect(formatFileSize(2 * 1024 * 1024)).toBe('2.0 МБ')
  })
})
