import userEvent from '@testing-library/user-event'
import { renderWithProviders, screen, waitFor } from '@tests/render'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { exportCandidatesToCsv, exportCandidatesToXlsx } from '../../lib/exportCandidates'
import { candidateFixture } from '../../testing/fixtures'

import { ExportCandidatesButton } from './ExportCandidatesButton'

vi.mock('../../lib/exportCandidates', () => ({
  exportCandidatesToCsv: vi.fn(),
  exportCandidatesToXlsx: vi.fn(),
}))

const exportCandidatesToCsvMock = vi.mocked(exportCandidatesToCsv)
const exportCandidatesToXlsxMock = vi.mocked(exportCandidatesToXlsx)

const renderExportCandidatesButton = (candidates = [candidateFixture]) => {
  return renderWithProviders(<ExportCandidatesButton candidates={candidates} />)
}

describe('ExportCandidatesButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    exportCandidatesToXlsxMock.mockResolvedValue()
  })

  it('блокирует кнопку, если кандидатов нет', () => {
    renderExportCandidatesButton([])

    expect(screen.getByRole('button', { name: 'Выгрузить' })).toBeDisabled()
  })

  it('разблокирует кнопку, если есть кандидаты', () => {
    renderExportCandidatesButton()

    expect(screen.getByRole('button', { name: 'Выгрузить' })).toBeEnabled()
  })

  it('открывает список форматов экспорта', async () => {
    const user = userEvent.setup()

    renderExportCandidatesButton()

    expect(screen.queryByRole('button', { name: 'Скачать XLSX' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Выгрузить' }))

    expect(screen.getByRole('button', { name: 'Скачать XLSX' })).toBeInTheDocument()

    expect(screen.getByRole('button', { name: 'Скачать CSV' })).toBeInTheDocument()
  })

  it('закрывает список при повторном нажатии на кнопку', async () => {
    const user = userEvent.setup()

    renderExportCandidatesButton()

    const exportButton = screen.getByRole('button', {
      name: 'Выгрузить',
    })

    await user.click(exportButton)

    expect(screen.getByRole('button', { name: 'Скачать XLSX' })).toBeInTheDocument()

    await user.click(exportButton)

    expect(screen.queryByRole('button', { name: 'Скачать XLSX' })).not.toBeInTheDocument()
  })

  it('выгружает кандидатов в CSV', async () => {
    const user = userEvent.setup()

    renderExportCandidatesButton()

    await user.click(screen.getByRole('button', { name: 'Выгрузить' }))

    await user.click(screen.getByRole('button', { name: 'Скачать CSV' }))

    expect(exportCandidatesToCsvMock).toHaveBeenCalledTimes(1)
    expect(exportCandidatesToCsvMock).toHaveBeenCalledWith([candidateFixture])
  })

  it('закрывает список после запуска CSV-экспорта', async () => {
    const user = userEvent.setup()

    renderExportCandidatesButton()

    await user.click(screen.getByRole('button', { name: 'Выгрузить' }))

    await user.click(screen.getByRole('button', { name: 'Скачать CSV' }))

    expect(screen.queryByRole('button', { name: 'Скачать CSV' })).not.toBeInTheDocument()
  })

  it('выгружает кандидатов в XLSX', async () => {
    const user = userEvent.setup()

    renderExportCandidatesButton()

    await user.click(screen.getByRole('button', { name: 'Выгрузить' }))

    await user.click(screen.getByRole('button', { name: 'Скачать XLSX' }))

    expect(exportCandidatesToXlsxMock).toHaveBeenCalledTimes(1)
    expect(exportCandidatesToXlsxMock).toHaveBeenCalledWith([candidateFixture])
  })

  it('закрывает список после запуска XLSX-экспорта', async () => {
    const user = userEvent.setup()

    renderExportCandidatesButton()

    await user.click(screen.getByRole('button', { name: 'Выгрузить' }))

    await user.click(screen.getByRole('button', { name: 'Скачать XLSX' }))

    expect(screen.queryByRole('button', { name: 'Скачать XLSX' })).not.toBeInTheDocument()
  })

  it('блокирует кнопку на время XLSX-экспорта', async () => {
    const user = userEvent.setup()

    let resolveExport: (() => void) | undefined

    exportCandidatesToXlsxMock.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveExport = resolve
        }),
    )

    renderExportCandidatesButton()

    const exportButton = screen.getByRole('button', {
      name: 'Выгрузить',
    })

    await user.click(exportButton)

    await user.click(screen.getByRole('button', { name: 'Скачать XLSX' }))

    expect(exportButton).toBeDisabled()

    resolveExport?.()

    await waitFor(() => {
      expect(exportButton).toBeEnabled()
    })
  })

  it('снимает блокировку, если XLSX-экспорт завершился с ошибкой', async () => {
    const user = userEvent.setup()

    exportCandidatesToXlsxMock.mockRejectedValue(new Error('Export failed'))

    renderExportCandidatesButton()

    const exportButton = screen.getByRole('button', {
      name: 'Выгрузить',
    })

    await user.click(exportButton)

    await user.click(screen.getByRole('button', { name: 'Скачать XLSX' }))

    expect(exportCandidatesToXlsxMock).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(exportButton).toBeEnabled()
    })
  })
})
