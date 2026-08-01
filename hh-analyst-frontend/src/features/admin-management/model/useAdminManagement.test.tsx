import { act, renderHook, waitFor } from '@testing-library/react'
import { server } from '@tests/msw/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { adminFixture, adminsFixture, disabledAdminResponseFixture } from '../testing/fixtures'
import { createDisableAdminHandler, createGetAdminsHandler } from '../testing/handlers'

import { useAdminManagement } from './useAdminManagement'

describe('useAdminManagement', () => {
  beforeEach(() => {
    server.use(createGetAdminsHandler({ body: adminsFixture }))
  })

  it('загружает список администраторов через msw handler', async () => {
    const { result } = renderHook(() => useAdminManagement())

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false)
    })

    expect(result.current.error).toBeNull()
    expect(result.current.admins).toEqual(adminsFixture)
  })

  it('обновляет администратора после отключения через msw handler', async () => {
    const onDisableRequest = vi.fn()
    server.use(
      createDisableAdminHandler({
        body: disabledAdminResponseFixture,
        onRequest: onDisableRequest,
      }),
    )

    const { result } = renderHook(() => useAdminManagement())

    await waitFor(() => {
      expect(result.current.admins).toEqual(adminsFixture)
    })

    await act(async () => {
      await result.current.handleAdminDisable(adminFixture.userId)
    })

    expect(onDisableRequest).toHaveBeenCalledTimes(1)
    expect(result.current.admins).toContainEqual(disabledAdminResponseFixture)
  })
})
