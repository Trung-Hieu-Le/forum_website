import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import authApi from '@/services/api/auth'

// Helper function to get cookie value
function getCookie(name) {
  const value = `; ${document.cookie}`
  const parts = value.split(`; ${name}=`)
  if (parts.length === 2) return parts.pop().split(';').shift()
  return null
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isLoading = ref(false)

  // Check if token exists in cookie (backend uses 'tokenAuth' cookie)
  const token = computed(() => getCookie('tokenAuth'))
  const isAuthenticated = computed(() => !!token.value)

  async function login(credentials) {
    isLoading.value = true
    try {
      const response = await authApi.login(credentials)
      // Backend returns ApiResponse: { status, type, message, data }
      // Backend sets token in cookie automatically
      if (response.data && response.data.status === 'ok') {
        // Login successful, token is in cookie
        // No need to fetch user info yet as backend doesn't have /api/auth/me endpoint
        return response
      } else {
        // Response indicates error
        throw new Error(response.data?.message || 'Đăng nhập thất bại')
      }
    } catch (error) {
      // Re-throw to let the caller handle it
      throw error
    } finally {
      isLoading.value = false
    }
  }

  async function register(userData) {
    isLoading.value = true
    try {
      const response = await authApi.register(userData)
      return response
    } catch (error) {
      throw error
    } finally {
      isLoading.value = false
    }
  }

  async function logout() {
    try {
      await authApi.logout()
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      user.value = null
      // Cookie will be cleared by backend
    }
  }

  async function fetchCurrentUser() {
    if (!token.value) return
    
    isLoading.value = true
    try {
      const response = await authApi.getCurrentUser()
      user.value = response.data
    } catch (error) {
      // If token is invalid, logout
      logout()
      throw error
    } finally {
      isLoading.value = false
    }
  }

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    fetchCurrentUser,
  }
})


