<template>
  <div class="forgot-password-view">
    <div class="container">
      <div class="row justify-content-center align-items-center min-vh-100">
        <div class="col-md-5">
          <div class="card shadow">
            <div class="card-body p-5">
              <h2 class="text-center mb-4">Quên mật khẩu</h2>
              <p class="text-muted text-center mb-4">
                Nhập email của bạn để nhận liên kết đặt lại mật khẩu
              </p>
              
              <form @submit.prevent="handleSubmit">
                <div class="mb-3">
                  <label for="email" class="form-label">Email</label>
                  <input
                    id="email"
                    v-model="form.email"
                    type="email"
                    class="form-control"
                    :class="{ 'is-invalid': errors.email }"
                    required
                  />
                  <div v-if="errors.email" class="invalid-feedback">
                    {{ errors.email }}
                  </div>
                </div>

                <button
                  type="submit"
                  class="btn btn-primary w-100 mb-3"
                  :disabled="isLoading"
                >
                  <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                  Gửi liên kết
                </button>
              </form>

              <div class="text-center">
                <router-link to="/auth/login" class="text-muted">
                  Quay lại đăng nhập
                </router-link>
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
import { useToastStore } from '@/stores/toast'
import authApi from '@/services/api/auth'

const toastStore = useToastStore()

const form = ref({
  email: '',
})

const errors = ref({})
const isLoading = ref(false)

async function handleSubmit() {
  errors.value = {}
  isLoading.value = true

  try {
    await authApi.forgotPassword(form.value.email)
    toastStore.success('Đã gửi liên kết đặt lại mật khẩu đến email của bạn')
    form.value.email = ''
  } catch (error) {
    if (error.response?.data?.errors) {
      errors.value = error.response.data.errors
    } else {
      toastStore.error(error.response?.data?.message || 'Có lỗi xảy ra')
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.forgot-password-view {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.card {
  border: none;
  border-radius: 15px;
}
</style>


