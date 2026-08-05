import type { Candidate } from '../types'

import { getCandidateName, selectionResultView } from './candidates'

const columns = ['ID', 'ФИО', 'Email', 'Возраст', 'ВУЗ', 'Результат отбора', 'Балл'] as const

const EXTENSIONS = ['xlsx', 'csv'] as const
type ExtensionsTypes = (typeof EXTENSIONS)[number]

const createFilename = (extension: ExtensionsTypes): string => {
  const date = new Date().toISOString().slice(0, 10)

  return `candidates-${date}.${extension}`
}

const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  link.click()

  URL.revokeObjectURL(url)
}

const candidateToRow = (candidate: Candidate) => [
  candidate.userId,
  getCandidateName(candidate.firstName, candidate.lastName, candidate.middleName),
  candidate.email,
  candidate.age ?? '',
  candidate.university ?? '',
  selectionResultView[candidate.selectionResult].text,
  candidate.totalScore,
]

export async function exportCandidatesToXlsx(candidates: Candidate[]): Promise<void> {
  const { Workbook } = await import('exceljs')

  const workbook = new Workbook()
  const worksheet = workbook.addWorksheet('Абитуриенты')

  worksheet.columns = [
    { header: columns[0], key: 'id', width: 12 },
    { header: columns[1], key: 'name', width: 35 },
    { header: columns[2], key: 'email', width: 35 },
    { header: columns[3], key: 'age', width: 12 },
    { header: columns[4], key: 'university', width: 40 },
    { header: columns[5], key: 'selectionResult', width: 22 },
    { header: columns[6], key: 'totalScore', width: 12 },
  ]

  candidates.forEach((candidate) => {
    worksheet.addRow(candidateToRow(candidate))
  })

  worksheet.getRow(1).font = { bold: true }
  worksheet.views = [{ state: 'frozen', ySplit: 1 }]
  worksheet.autoFilter = {
    from: 'A1',
    to: 'G1',
  }

  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([new Uint8Array(buffer)], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  })

  downloadBlob(blob, createFilename('xlsx'))
}

const escapeCsvCell = (value: unknown): string => {
  let stringValue = String(value)

  if (/^[=+\-@]/.test(stringValue)) {
    stringValue = `'${stringValue}`
  }

  return `"${stringValue.replaceAll('"', '""')}"`
}

export function exportCandidatesToCsv(candidates: Candidate[]): void {
  const rows = [columns, ...candidates.map(candidateToRow)]

  const csv = rows.map((row) => row.map(escapeCsvCell).join(';')).join('\r\n')

  const blob = new Blob([`\uFEFF${csv}`], {
    type: 'text/csv;charset=utf-8',
  })

  downloadBlob(blob, createFilename('csv'))
}
