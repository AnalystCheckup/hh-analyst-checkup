import type { BaseQueryFn } from '@reduxjs/toolkit/query'
import type { AxiosError, AxiosRequestConfig } from 'axios'

import { axiosInstance } from './api-client'
import type { ApiErrorResponse } from './types'

export function axiosBaseQuery(): BaseQueryFn<AxiosRequestConfig, unknown, ApiErrorResponse> {
  return async (config) => {
    try {
      const response = await axiosInstance.request(config)
      return { data: response.data }
    } catch (err) {
      const error = err as AxiosError<ApiErrorResponse>
      return {
        error: error.response?.data ?? {
          status: error.response?.status ?? 0,
          error: 'Unknown error',
          message: error.message,
          path: config.url ?? '',
          fieldErrors: null,
        },
      }
    }
  }
}
