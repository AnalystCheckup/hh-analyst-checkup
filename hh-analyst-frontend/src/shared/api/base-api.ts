import type { AxiosRequestConfig, AxiosResponse } from 'axios'

import { axiosInstance } from './api-client'

export type ApiRequestConfig<TBody = unknown> = AxiosRequestConfig<TBody>

export async function apiRequest<TResponse = void, TBody = unknown>(
  config: ApiRequestConfig<TBody>,
): Promise<TResponse> {
  const response: AxiosResponse<TResponse> = await axiosInstance.request<
    TResponse,
    AxiosResponse<TResponse>,
    TBody
  >(config)

  return response.data
}
