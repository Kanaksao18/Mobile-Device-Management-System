import axios from 'axios'

const TOKEN_KEY = 'mdm_token'

let unauthorizedHandler = null

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler
}

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_BASE_URL && import.meta.env.VITE_API_BASE_URL.trim()) || 'http://localhost:8081',
})

api.interceptors.request.use((config) => {
  // Attach JWT to every outgoing API request when available.
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Centralized auth expiry handling keeps page-level code simpler.
    const status = error?.response?.status
    const url = String(error?.config?.url || '')
    const isAuthRequest = url.includes('/api/auth/')

    if (!isAuthRequest && (status === 401 || status === 403)) {
      localStorage.removeItem(TOKEN_KEY)
      if (unauthorizedHandler) {
        unauthorizedHandler()
      } else {
        window.location.assign('/login')
      }
    }
    return Promise.reject(error)
  },
)

export { TOKEN_KEY }
export default api
