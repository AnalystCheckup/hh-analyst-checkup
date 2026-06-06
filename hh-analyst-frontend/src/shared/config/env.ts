const DEFAULT_API_BASE_URL = 'http://localhost:8080/api'
const DEFAULT_APP_ENVIRONMENT = 'local'

export const CONFIG = {
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL,
  },
  app: {
    environment: import.meta.env.VITE_APP_ENV ?? DEFAULT_APP_ENVIRONMENT,
  },
} as const
