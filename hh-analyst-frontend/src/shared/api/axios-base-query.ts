import type { BaseQueryFn } from '@reduxjs/toolkit/query'
import { type AxiosRequestConfig, isAxiosError } from 'axios'

import { axiosInstance } from './api-client'
import type { ApiErrorResponse } from './types'

export function axiosBaseQuery(): BaseQueryFn<AxiosRequestConfig, unknown, ApiErrorResponse> {
  return async (config) => {
    try {
      const response = await axiosInstance.request(config)
      return { data: response.data }
    } catch (error) {
      if (isAxiosError<ApiErrorResponse>(error) && error.response?.data) {
        return {
          error: {
            ...error.response.data,
            status: error.response.status,
          },
        }
      }

      return {
        error: {
          status: isAxiosError(error) ? (error.response?.status ?? 0) : 0,
          error: 'Unknown error',
          message: '',
          path: config.url ?? '',
          fieldErrors: null,
        },
      }
    }
  }
}
