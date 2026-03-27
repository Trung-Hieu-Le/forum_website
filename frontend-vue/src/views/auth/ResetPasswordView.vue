<template>
  <div class="reset-password-view">
    <div class="container">
      <div class="row justify-content-center align-items-center min-vh-100">
        <div class="col-md-5">
          <div class="card shadow">
            <div class="card-body p-5">
              <h2 class="text-center mb-4">Đặt lại mật khẩu</h2>
              
              <form @submit.prevent="handleSubmit">
                <div class="mb-3">
                  <label for="password" class="form-label">Mật khẩu mới</label>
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

                <div class="mb-3">
                  <label for="confirmPassword" class="form-label">Xác nhận mật khẩu</label>
                  <input
                    id="confirmPassword"
                    v-model="form.confirmPassword"
                    type="password"
                    class="form-control"
                    :class="{ 'is-invalid': errors.confirmPassword }"
                    required
                  />
                  <div v-if="errors.confirmPassword" class="invalid-feedback">
                    {{ errors.confirmPassword }}
                  </div>
                </div>

                <button
                  type="submit"
                  class="btn btn-primary w-100 mb-3"
                  :disabled="isLoading"
                >
                  <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                  Đặt lại mật khẩu
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useToastStore } from '@/stores/toast'
import authApi from '@/services/api/auth'

const router = useRouter()
const route = useRoute()
const toastStore = useToastStore()

const form = ref({
  password: '',
  confirmPassword: '',
  token: '',
})

const errors = ref({})
const isLoading = ref(false)

onMounted(() => {
  form.value.token = route.query.token || ''
  if (!form.value.token) {
    toastStore.error('Token không hợp lệ')
    router.push('/auth/login')
  }
})

async function handleSubmit() {
  errors.value = {}

  if (form.value.password !== form.value.confirmPassword) {
    errors.value.confirmPassword = 'Mật khẩu xác nhận không khớp'
    return
  }

  isLoading.value = true

  try {
    await authApi.resetPassword({
      token: form.value.token,
      password: form.value.password,
    })

    toastStore.success('Đặt lại mật khẩu thành công!')
    router.push('/auth/login')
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
.reset-password-view {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.card {
  border: none;
  border-radius: 15px;
}
</style>


