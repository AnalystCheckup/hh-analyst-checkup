import { http, HttpResponse } from 'msw'

import type { AdminUser } from '../types'

import { adminsFixture, disabledAdminResponseFixture } from './fixtures'

type RequestHandlerOptions<TResponse> = {
  body?: TResponse
  status?: number
}

type RequestCapture = {
  onRequest?: () => void
}

export const createGetAdminsHandler = ({
  body = adminsFixture,
  status = 200,
}: RequestHandlerOptions<AdminUser[]> = {}) =>
  http.get('*/admin/users', () => HttpResponse.json(body, { status }))

export const createDisableAdminHandler = ({
  body = disabledAdminResponseFixture,
  onRequest,
  status = 200,
}: RequestCapture & RequestHandlerOptions<AdminUser | null> = {}) =>
  http.patch('*/admin/users/:userId/disable', () => {
    onRequest?.()
    return HttpResponse.json(body, { status })
  })

export const getAdminsHandler = createGetAdminsHandler()
export const disableAdminHandler = createDisableAdminHandler()

export const adminManagementHandlers = [getAdminsHandler, disableAdminHandler]
