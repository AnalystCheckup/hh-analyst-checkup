import { beforeEach, describe, expect, it, vi } from 'vitest'

import { candidateFixture } from '../testing/fixtures'
import type { Candidate } from '../types'

import { exportCandidatesToCsv, exportCandidatesToXlsx } from './exportCandidates'

import { toId } from '@/shared/types/ids'

const addRowMock = vi.fn()
const addWorksheetMock = vi.fn()
const writeBufferMock = vi.fn()
const getRowMock = vi.fn()

const worksheetMock = {
  columns: [],
  views: [],
  autoFilter: undefined,
  addRow: addRowMock,
  getRow: getRowMock,
}

const workbookMock = {
  addWorksheet: addWorksheetMock,
  xlsx: {
    writeBuffer: writeBufferMock,
  },
}

vi.mock('exceljs', () => ({
  Workbook: vi.fn(function Workbook() {
    return workbookMock
  }),
}))

const createObjectURLMock = vi.fn<(object: Blob | MediaSource) => string>()
const revokeObjectURLMock = vi.fn<(url: string) => void>()
const linkClickMock = vi.fn<(link: HTMLAnchorElement) => void>()

const getDownloadedBlob = (): Blob => {
  const blob = createObjectURLMock.mock.calls.at(-1)?.[0]

  if (!(blob instanceof Blob)) {
    throw new Error('Expected downloaded object to be a Blob')
  }

  return blob
}

const getClickedLink = (): HTMLAnchorElement => {
  const link = linkClickMock.mock.calls.at(-1)?.[0]

  if (link === undefined) {
    throw new Error('Expected download link to be clicked')
  }

  return link
}

const headerRowMock: { font: { bold?: boolean } } = {
  font: {},
}

const candidate: Candidate = {
  ...candidateFixture,
  userId: toId(42, 'Candidate'),
  firstName: 'Иван',
  lastName: 'Иванов',
  middleName: 'Иванович',
  email: 'ivan@example.com',
  age: 20,
  university: 'Финансовый университет',
  selectionResult: 'PASS',
  totalScore: 95,
}

describe('exportCandidates', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-07-31T12:00:00.000Z'))

    worksheetMock.columns = []
    worksheetMock.views = []
    worksheetMock.autoFilter = undefined

    addWorksheetMock.mockReturnValue(worksheetMock)
    writeBufferMock.mockResolvedValue(new Uint8Array([1, 2, 3]).buffer)

    headerRowMock.font = {}
    getRowMock.mockReturnValue(headerRowMock)

    vi.stubGlobal('URL', {
      createObjectURL: createObjectURLMock.mockReturnValue('blob:test-url'),
      revokeObjectURL: revokeObjectURLMock,
    })

    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function click(
      this: HTMLAnchorElement,
    ) {
      linkClickMock(this)
    })
  })

  it('экспортирует кандидатов в CSV', async () => {
    exportCandidatesToCsv([candidate])

    expect(createObjectURLMock).toHaveBeenCalledTimes(1)

    const blob = getDownloadedBlob()

    expect(blob).toBeInstanceOf(Blob)
    expect(blob.type).toBe('text/csv;charset=utf-8')

    const bytes = new Uint8Array(await blob.arrayBuffer())

    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf])

    const csv = await blob.text()

    expect(csv).toBe(
      [
        '"ID";"ФИО";"Email";"Возраст";"ВУЗ";"Результат отбора";"Балл"',
        '"42";"Иванов Иван Иванович";"ivan@example.com";"20";"Финансовый университет";"Прошел";"95"',
      ].join('\r\n'),
    )
  })

  it('скачивает CSV с датой в имени файла', () => {
    exportCandidatesToCsv([candidate])

    const link = getClickedLink()

    expect(link.href).toBe('blob:test-url')
    expect(link.download).toBe('candidates-2026-07-31.csv')
    expect(linkClickMock).toHaveBeenCalledTimes(1)
    expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:test-url')
  })

  it('экранирует кавычки в CSV', async () => {
    exportCandidatesToCsv([
      {
        ...candidate,
        university: 'Университет "Высшая школа"',
      },
    ])

    const blob = getDownloadedBlob()
    const csv = await blob.text()

    expect(csv).toContain('"Университет ""Высшая школа"""')
  })

  it.each(['=', '+', '-', '@'])('защищает CSV-ячейки, начинающиеся с %s', async (prefix) => {
    exportCandidatesToCsv([
      {
        ...candidate,
        university: `${prefix}опасная формула`,
      },
    ])

    const blob = getDownloadedBlob()
    const csv = await blob.text()

    expect(csv).toContain(`"'${prefix}опасная формула"`)
  })

  it('подставляет пустые значения для отсутствующих возраста и ВУЗа', async () => {
    exportCandidatesToCsv([
      {
        ...candidate,
        age: null,
        university: null,
      },
    ])

    const blob = getDownloadedBlob()
    const csv = await blob.text()

    expect(csv).toContain('"42";"Иванов Иван Иванович";"ivan@example.com";"";"";"Прошел";"95"')
  })

  it('создает XLSX с колонками, строками, фильтром и закрепленным заголовком', async () => {
    await exportCandidatesToXlsx([candidate])

    expect(addWorksheetMock).toHaveBeenCalledWith('Абитуриенты')

    expect(worksheetMock.columns).toEqual([
      { header: 'ID', key: 'id', width: 12 },
      { header: 'ФИО', key: 'name', width: 35 },
      { header: 'Email', key: 'email', width: 35 },
      { header: 'Возраст', key: 'age', width: 12 },
      { header: 'ВУЗ', key: 'university', width: 40 },
      {
        header: 'Результат отбора',
        key: 'selectionResult',
        width: 22,
      },
      { header: 'Балл', key: 'totalScore', width: 12 },
    ])

    expect(addRowMock).toHaveBeenCalledWith([
      42,
      'Иванов Иван Иванович',
      'ivan@example.com',
      20,
      'Финансовый университет',
      'Прошел',
      95,
    ])

    expect(getRowMock).toHaveBeenCalledWith(1)
    expect(headerRowMock.font).toEqual({
      bold: true,
    })

    expect(worksheetMock.views).toEqual([
      {
        state: 'frozen',
        ySplit: 1,
      },
    ])

    expect(worksheetMock.autoFilter).toEqual({
      from: 'A1',
      to: 'G1',
    })

    expect(writeBufferMock).toHaveBeenCalledTimes(1)
  })

  it('скачивает XLSX с корректным MIME-типом и именем файла', async () => {
    await exportCandidatesToXlsx([candidate])

    const blob = getDownloadedBlob()

    expect(blob).toBeInstanceOf(Blob)
    expect(blob.type).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')

    expect(getClickedLink().download).toBe('candidates-2026-07-31.xlsx')
    expect(linkClickMock).toHaveBeenCalledTimes(1)
    expect(revokeObjectURLMock).toHaveBeenCalledWith('blob:test-url')
  })
})
