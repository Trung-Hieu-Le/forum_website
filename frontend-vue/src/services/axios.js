import axios from 'axios'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

// Use relative path in development to leverage Vite proxy
// Use full URL in production
const baseURL = import.meta.env.DEV 
  ? '' // Use relative path, Vite proxy will handle it
  : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081')

const apiClient = axios.create({
  baseURL: baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important: Send cookies with requests
})

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Backend uses cookie-based auth, so we don't need to set Authorization header
    // Cookies are automatically sent with withCredentials: true
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
apiClient.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    const toastStore = useToastStore()
    
    if (error.response) {
      const status = error.response.status
      // Backend returns ApiResponse format: { status, type, message, data }
      const apiResponse = error.response.data
      const message = apiResponse?.message || 'Đã có lỗi xảy ra'
      
      switch (status) {
        case 401:
          // Unauthorized - redirect to login
          const authStore = useAuthStore()
          authStore.logout()
          window.location.href = '/auth/login'
          break
        case 403:
          toastStore.error('Bạn không có quyền truy cập')
          break
        case 404:
          toastStore.error('Không tìm thấy tài nguyên')
          break
        case 500:
          toastStore.error('Lỗi máy chủ')
          break
        default:
          toastStore.error(message)
      }
    } else if (error.request) {
      toastStore.error('Không thể kết nối đến máy chủ')
    } else {
      toastStore.error('Đã có lỗi xảy ra')
    }
    
    return Promise.reject(error)
  }
)

export default apiClient


