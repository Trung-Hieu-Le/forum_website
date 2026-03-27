<template>
  <div class="privacy-view">
    <h3 class="mb-4">Bảo mật & Quyền riêng tư</h3>
    
    <form @submit.prevent="handleChangePassword">
      <h5 class="mb-3">Đổi mật khẩu</h5>
      
      <div class="mb-3">
        <label class="form-label">Mật khẩu hiện tại</label>
        <input
          v-model="form.currentPassword"
          type="password"
          class="form-control"
          :class="{ 'is-invalid': errors.currentPassword }"
        />
        <div v-if="errors.currentPassword" class="invalid-feedback">
          {{ errors.currentPassword }}
        </div>
      </div>

      <div class="mb-3">
        <label class="form-label">Mật khẩu mới</label>
        <input
          v-model="form.newPassword"
          type="password"
          class="form-control"
          :class="{ 'is-invalid': errors.newPassword }"
        />
        <div v-if="errors.newPassword" class="invalid-feedback">
          {{ errors.newPassword }}
        </div>
      </div>

      <div class="mb-3">
        <label class="form-label">Xác nhận mật khẩu mới</label>
        <input
          v-model="form.confirmPassword"
          type="password"
          class="form-control"
          :class="{ 'is-invalid': errors.confirmPassword }"
        />
        <div v-if="errors.confirmPassword" class="invalid-feedback">
          {{ errors.confirmPassword }}
        </div>
      </div>

      <button
        type="submit"
        class="btn btn-primary"
        :disabled="isLoading"
      >
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
        Đổi mật khẩu
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useToastStore } from '@/stores/toast'
import authApi from '@/services/api/auth'

const toastStore = useToastStore()

const form = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const errors = ref({})
const isLoading = ref(false)

async function handleChangePassword() {
  errors.value = {}

  if (form.value.newPassword !== form.value.confirmPassword) {
    errors.value.confirmPassword = 'Mật khẩu xác nhận không khớp'
    return
  }

  isLoading.value = true

  try {
    await authApi.changePassword({
      currentPassword: form.value.currentPassword,
      newPassword: form.value.newPassword,
    })

    toastStore.success('Đã đổi mật khẩu thành công')
    form.value = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    }
  } catch (error) {
    if (error.response?.data?.errors) {
      errors.value = error.response.data.errors
    } else {
      toastStore.error(error.response?.data?.message || 'Không thể đổi mật khẩu')
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
</style>


