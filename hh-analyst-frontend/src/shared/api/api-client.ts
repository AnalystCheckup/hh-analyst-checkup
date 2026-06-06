import axios from 'axios'

import { CONFIG } from '../config/env'

export const axiosInstance = axios.create({
  baseURL: CONFIG.api.baseUrl,
  withCredentials: true,
})
