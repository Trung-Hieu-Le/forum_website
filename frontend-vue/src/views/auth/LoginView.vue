<template>
  <div class="login-view">
    <div class="container">
      <div class="row justify-content-center align-items-center min-vh-100">
        <div class="col-md-5">
          <div class="card shadow">
            <div class="card-body p-5">
              <h2 class="text-center mb-4">Đăng nhập</h2>
              
              <form @submit.prevent="handleSubmit">
                <div class="mb-3">
                  <label for="username" class="form-label">Tên đăng nhập</label>
                  <input
                    id="username"
                    v-model="form.username"
                    type="text"
                    class="form-control"
                    :class="{ 'is-invalid': errors.username }"
                    required
                  />
                  <div v-if="errors.username" class="invalid-feedback">
                    {{ errors.username }}
                  </div>
                </div>

                <div class="mb-3">
                  <label for="password" class="form-label">Mật khẩu</label>
                  <input
                    id="password"
                    v-model="form.password"
                    type="password"
                    class="form-control"
                    :class="{ 'is-invalid': errors.password }"
                    required
                  />
                  <div v-if="errors.password" class="invalid-feedback">
                    {{ errors.password }}
                  </div>
                </div>

                <div class="mb-3 form-check">
                  <input
                    id="remember"
                    v-model="form.remember"
                    type="checkbox"
                    class="form-check-input"
                  />
                  <label for="remember" class="form-check-label">
                    Ghi nhớ đăng nhập
                  </label>
                </div>

                <button
                  type="submit"
                  class="btn btn-primary w-100 mb-3"
                  :disabled="isLoading"
                >
                  <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                  Đăng nhập
                </button>
              </form>

              <div class="text-center">
                <router-link to="/auth/forgot-password" class="text-muted small">
                  Quên mật khẩu?
                </router-link>
              </div>

              <hr />

              <div class="text-center">
                <p class="mb-0">
                  Chưa có tài khoản?
                  <router-link to="/auth/register">Đăng ký ngay</router-link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'

const router = useRouter()
const authStore = useAuthStore()
const toastStore = useToastStore()

const form = ref({
  username: '',
  password: '',
  remember: false,
})

const errors = ref({})
const isLoading = ref(false)

async function handleSubmit() {
  errors.value = {}
  isLoading.value = true

  try {
    const response = await authStore.login({
      username: form.value.username,
      password: form.value.password,
    })

    // Check if response indicates success
    if (response && response.data && response.data.status === 'ok') {
      toastStore.success(response.data.message || 'Đăng nhập thành công!')
      router.push('/')
    } else {
      toastStore.error('Đăng nhập thất bại')
    }
  } catch (error) {
    console.error('Login error:', error)
    
    // Handle validation errors
    if (error.response?.data?.data) {
      // Backend returns errors in data field
      errors.value = error.response.data.data
    } else if (error.response?.data?.errors) {
      errors.value = error.response.data.errors
    }
    
    // Show error message
    const errorMessage = error.response?.data?.message || error.message || 'Đăng nhập thất bại'
    toastStore.error(errorMessage)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.login-view {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.card {
  border: none;
  border-radius: 15px;
}
</style>


