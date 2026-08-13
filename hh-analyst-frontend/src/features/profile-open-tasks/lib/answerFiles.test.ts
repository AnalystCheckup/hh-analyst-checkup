import { AxiosError, AxiosHeaders } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { answerFileFixture } from '../testing/fixtures'

import { getStagedFileKey, mergeStagedFiles, toUploadableFile } from './answerFiles'

import type { ApiErrorResponse } from '@/shared/api'
import { apiRequest } from '@/shared/api'

vi.mock('@/shared/api', () => ({
  apiRequest: vi.fn(),
}))

const mockApiRequest = vi.mocked(apiRequest)

function createAxiosError(status: number, data: ApiErrorResponse): AxiosError<ApiErrorResponse> {
  return new AxiosError('Request failed', String(status), undefined, undefined, {
    status,
    statusText: data.error,
    headers: new AxiosHeaders(),
    config: { headers: new AxiosHeaders() },
    data,
  })
}

describe('getStagedFileKey', () => {
  it('строит одинаковый ключ для одного и того же файла', () => {
    const file = new File(['content'], 'solution.sql', { type: 'text/plain' })

    expect(getStagedFileKey(file)).toBe(getStagedFileKey(file))
  })

  it('строит разные ключи для файлов с разным именем', () => {
    const fileA = new File(['content'], 'a.sql')
    const fileB = new File(['content'], 'b.sql')

    expect(getStagedFileKey(fileA)).not.toBe(getStagedFileKey(fileB))
  })
})

describe('mergeStagedFiles', () => {
  it('добавляет новые файлы к текущим', () => {
    const existing = [new File(['a'], 'a.sql')]
    const next = [new File(['b'], 'b.sql')]

    const merged = mergeStagedFiles(existing, next)

    expect(merged).toHaveLength(2)
    expect(merged.map((file) => file.name)).toEqual(['a.sql', 'b.sql'])
  })

  it('не дублирует уже добавленный файл', () => {
    const file = new File(['a'], 'a.sql')

    const merged = mergeStagedFiles([file], [file])

    expect(merged).toHaveLength(1)
  })
})

describe('toUploadableFile', () => {
  beforeEach(() => {
    mockApiRequest.mockReset()
  })

  it('скачивает файл ответа и переупаковывает в File с тем же именем', async () => {
    const blob = new Blob(['select 1'], { type: 'text/plain' })
    mockApiRequest.mockResolvedValueOnce(blob)

    const file = await toUploadableFile(answerFileFixture)

    expect(mockApiRequest).toHaveBeenCalledWith({
      method: 'GET',
      url: answerFileFixture.url,
      responseType: 'blob',
    })
    expect(file.name).toBe(answerFileFixture.originalName)
    expect(file.type).toBe('text/plain')
  })

  it('бросает понятную ошибку, если скачать файл не удалось', async () => {
    mockApiRequest.mockRejectedValueOnce(new Error('network error'))

    await expect(toUploadableFile(answerFileFixture)).rejects.toThrow(
      `Не удалось скачать файл ${answerFileFixture.originalName}`,
    )
  })

  it('не показывает backend-сообщение, если скачивание файла упало API-ошибкой', async () => {
    mockApiRequest.mockRejectedValueOnce(
      createAxiosError(403, {
        status: 403,
        error: 'Forbidden',
        message: 'Файл больше недоступен',
        path: answerFileFixture.url,
        fieldErrors: null,
      }),
    )

    await expect(toUploadableFile(answerFileFixture)).rejects.toThrow(
      `Не удалось скачать файл ${answerFileFixture.originalName}`,
    )
  })
})
