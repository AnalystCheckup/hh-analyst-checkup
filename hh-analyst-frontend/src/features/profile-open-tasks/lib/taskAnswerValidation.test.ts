import { describe, expect, it } from 'vitest'

import {
  ANSWER_ACCEPT,
  getAnswerFilesValidationError,
  getAnswerFileValidationError,
  hasAllowedExtension,
} from './taskAnswerValidation'

describe('taskAnswerValidation', () => {
  it('для письменного задания разрешает не более 1 файла', () => {
    const file = new File(['text'], 'answer.pdf', { type: 'application/pdf' })

    expect(getAnswerFileValidationError(file, 'WRITTEN', 0)).toBeNull()
    expect(getAnswerFileValidationError(file, 'WRITTEN', 1)).toMatch(/не более 1 файла/)
  })

  it('для задания с кодом разрешает не более 2 файлов', () => {
    const file = new File(['text'], 'answer.py', { type: 'text/plain' })

    expect(getAnswerFileValidationError(file, 'CODE', 1)).toBeNull()
    expect(getAnswerFileValidationError(file, 'CODE', 2)).toMatch(/не более 2 файлов/)
  })

  it('отклоняет запрещённое расширение', () => {
    const file = new File(['text'], 'answer.exe', { type: 'application/octet-stream' })

    expect(getAnswerFileValidationError(file, 'WRITTEN', 0)).toMatch(/Разрешены только файлы/)
  })

  it('отклоняет пустой файл', () => {
    const file = new File([], 'answer.pdf', { type: 'application/pdf' })

    expect(getAnswerFileValidationError(file, 'WRITTEN', 0)).toBe('Файл не должен быть пустым.')
  })

  it('getAnswerFilesValidationError учитывает уже добавленные и новые файлы вместе', () => {
    const files = [new File(['a'], 'a.py'), new File(['b'], 'b.py')]

    expect(getAnswerFilesValidationError(files, 'CODE', 0)).toBeNull()
    expect(getAnswerFilesValidationError(files, 'CODE', 1)).toMatch(/не более 2 файлов/)
  })

  it('hasAllowedExtension проверяет имя файла без учёта регистра', () => {
    expect(hasAllowedExtension('answer.SQL', 'CODE')).toBe(true)
    expect(hasAllowedExtension('answer.exe', 'CODE')).toBe(false)
  })

  it('ANSWER_ACCEPT содержит расширения через запятую', () => {
    expect(ANSWER_ACCEPT.WRITTEN).toContain('.pdf')
    expect(ANSWER_ACCEPT.CODE).toContain('.py')
  })
})
