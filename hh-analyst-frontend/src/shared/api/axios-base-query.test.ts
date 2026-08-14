import type { BaseQueryApi } from '@reduxjs/toolkit/query'
import { AxiosError, AxiosHeaders } from 'axios'
import { describe, expect, it, vi } from 'vitest'

import { axiosBaseQuery } from './axios-base-query'
import type { ApiErrorResponse } from './types'

const { requestMock } = vi.hoisted(() => ({
  requestMock: vi.fn(),
}))

vi.mock('./api-client', () => ({
  axiosInstance: {
    request: requestMock,
  },
}))

describe('axiosBaseQuery', () => {
  it('возвращает фактический HTTP-статус вместо некорректного статуса из тела', async () => {
    const data: ApiErrorResponse = {
      status: 0,
      error: 'Not Found',
      message: 'Ответ не найден',
      path: '/answers/1',
      fieldErrors: null,
    }
    const error = new AxiosError('Request failed', '404', undefined, undefined, {
      status: 404,
      statusText: 'Not Found',
      headers: new AxiosHeaders(),
      config: { headers: new AxiosHeaders() },
      data,
    })

    requestMock.mockRejectedValueOnce(error)

    const result = await axiosBaseQuery()(
      { method: 'GET', url: '/answers/1' },
      {} as BaseQueryApi,
      {},
    )

    expect(result).toEqual({
      error: {
        ...data,
        status: 404,
      },
    })
  })
})
