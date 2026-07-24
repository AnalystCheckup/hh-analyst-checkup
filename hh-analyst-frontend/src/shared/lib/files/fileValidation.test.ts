import { describe, expect, it } from 'vitest'

import {
  CV_FILE_POLICY,
  EMAILS_FILE_POLICY,
  getSubmissionFilePolicy,
  TASK_MATERIAL_FILE_POLICY,
  validateFile,
  validateFiles,
} from './fileValidation'

const file = (name: string, size = 1) => new File([new Uint8Array(size)], name)

describe('file validation policies', () => {
  it('повторяет разрешённые бэкендом форматы для каждого сценария', () => {
    expect(CV_FILE_POLICY.extensions).toEqual(['.pdf', '.docx'])
    expect(TASK_MATERIAL_FILE_POLICY.extensions).toEqual(['.pdf', '.csv'])
    expect(EMAILS_FILE_POLICY.extensions).toEqual(['.csv'])
    expect(getSubmissionFilePolicy(true).extensions).toEqual([
      '.csv',
      '.ipynb',
      '.xlsx',
      '.py',
      '.sql',
      '.md',
      '.txt',
      '.pdf',
    ])
  })

  it('не принимает пустые и слишком большие файлы', () => {
    expect(validateFile(new File([], 'resume.pdf'), CV_FILE_POLICY)).toBe(
      'Файл не должен быть пустым.',
    )
    expect(
      validateFile(file('resume.pdf', CV_FILE_POLICY.maxFileSizeBytes + 1), CV_FILE_POLICY),
    ).toBe('Размер файла не должен превышать 5 МБ.')
  })

  it('проверяет формат без учёта регистра', () => {
    expect(validateFile(file('RESUME.DOCX'), CV_FILE_POLICY)).toBeNull()
    expect(validateFile(file('resume.txt'), CV_FILE_POLICY)).toBe(CV_FILE_POLICY.formatError)
  })

  it('ограничивает общее число файлов ответа как бэкенд', () => {
    const codingPolicy = getSubmissionFilePolicy(true)
    const writtenPolicy = getSubmissionFilePolicy(false)

    expect(validateFiles([file('answer.pdf'), file('solution.py')], codingPolicy)).toBeNull()
    expect(
      validateFiles([file('answer.pdf'), file('solution.py'), file('query.sql')], codingPolicy),
    ).toBe('Можно загрузить не более 2 файлов.')
    expect(validateFile(file('second.pdf'), writtenPolicy, 1)).toBe(
      'Можно загрузить не более 1 файла.',
    )
  })
})
