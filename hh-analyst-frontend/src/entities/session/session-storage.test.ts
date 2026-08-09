import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/shared/lib/storage', () => ({
  CacheType: { LOCAL: 'local' },
  readCache: vi.fn(),
  writeCache: vi.fn(),
  removeCache: vi.fn(),
}))

import { readCache, removeCache, writeCache } from '@/shared/lib/storage'
const mockReadCache = vi.mocked(readCache)
const mockWriteCache = vi.mocked(writeCache)
const mockRemoveCache = vi.mocked(removeCache)

import { getSessionUser, removeSessionUser, saveSessionUser } from './session-storage'

const validUser = {
  firstName: 'Иван',
  lastName: 'Иванов',
  middleName: null,
  role: 'ADMIN' as const,
  status: 'COMPLETED' as const,
  birthDate: null,
  age: null,
  universityId: null,
  universityName: null,
  tokenExpiresAt: '2030-01-01T00:00:00.000Z',
}

describe('session-storage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('getSessionUser', () => {
    it('возвращает пользователя если данные валидны', () => {
      mockReadCache.mockReturnValue(validUser)
      expect(getSessionUser()).toEqual(validUser)
    })

    it('возвращает null если данных нет', () => {
      mockReadCache.mockReturnValue(null)
      expect(getSessionUser()).toBeNull()
    })

    it('возвращает null если отсутствует поле role', () => {
      mockReadCache.mockReturnValue({
        firstName: 'Иван',
        lastName: 'Иванов',
        status: 'COMPLETED',
        tokenExpiresAt: '2030-01-01T00:00:00.000Z',
      })
      expect(getSessionUser()).toBeNull()
    })

    it('возвращает null если role невалидна', () => {
      mockReadCache.mockReturnValue({ ...validUser, role: 'SUPERUSER' })
      expect(getSessionUser()).toBeNull()
    })

    it('возвращает null если отсутствует поле status', () => {
      mockReadCache.mockReturnValue({
        firstName: 'Иван',
        lastName: 'Иванов',
        role: 'ADMIN',
        tokenExpiresAt: '2030-01-01T00:00:00.000Z',
      })
      expect(getSessionUser()).toBeNull()
    })

    it('возвращает null если данные не объект', () => {
      mockReadCache.mockReturnValue('строка')
      expect(getSessionUser()).toBeNull()
    })

    it('принимает CANDIDATE как валидную роль', () => {
      mockReadCache.mockReturnValue({ ...validUser, role: 'CANDIDATE' })
      expect(getSessionUser()).not.toBeNull()
    })
  })

  describe('saveSessionUser', () => {
    it('вызывает writeCache с правильными аргументами', () => {
      saveSessionUser(validUser)
      expect(mockWriteCache).toHaveBeenCalledWith('user.state', validUser, 'local')
    })
  })

  describe('removeSessionUser', () => {
    it('вызывает removeCache с правильным ключом', () => {
      removeSessionUser()
      expect(mockRemoveCache).toHaveBeenCalledWith('user.state', 'local')
    })
  })
})
