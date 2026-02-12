<template>
  <div class="profile-view">
    <h3 class="mb-4">Thông tin cá nhân</h3>
    
    <form @submit.prevent="handleSubmit">
      <div class="text-center mb-4">
        <img
          :src="getAvatarUrl()"
          alt="Avatar"
          class="rounded-circle mb-3"
          width="120"
          height="120"
        />
        <div>
          <input
            ref="fileInput"
            type="file"
            accept="image/*"
            class="d-none"
            @change="handleFileChange"
          />
          <button
            type="button"
            class="btn btn-outline-primary btn-sm me-2"
            @click="$refs.fileInput.click()"
          >
            Chọn ảnh
          </button>
          <button
            v-if="profile.avatarUrl"
            type="button"
            class="btn btn-outline-danger btn-sm"
            @click="handleDeleteAvatar"
          >
            Xóa ảnh
          </button>
        </div>
      </div>

      <div class="mb-3">
        <label class="form-label">Tên đăng nhập</label>
        <input
          v-model="profile.username"
          type="text"
          class="form-control"
          disabled
        />
      </div>

      <div class="mb-3">
        <label class="form-label">Email</label>
        <input
          v-model="form.email"
          type="email"
          class="form-control"
          :class="{ 'is-invalid': errors.email }"
        />
        <div v-if="errors.email" class="invalid-feedback">
          {{ errors.email }}
        </div>
      </div>

      <div class="mb-3">
        <label class="form-label">Tên hiển thị</label>
        <input
          v-model="form.displayName"
          type="text"
          class="form-control"
          :class="{ 'is-invalid': errors.displayName }"
        />
        <div v-if="errors.displayName" class="invalid-feedback">
          {{ errors.displayName }}
        </div>
      </div>

      <div class="mb-3">
        <label class="form-label">Giới thiệu</label>
        <textarea
          v-model="form.bio"
          class="form-control"
          rows="3"
        ></textarea>
      </div>

      <button
        type="submit"
        class="btn btn-primary"
        :disabled="isLoading"
      >
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
        Lưu thay đổi
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useToastStore } from '@/stores/toast'
import userApi from '@/services/api/user'

const toastStore = useToastStore()

const profile = ref({})
const form = ref({
  email: '',
  displayName: '',
  bio: '',
})
const errors = ref({})
const isLoading = ref(false)
const previewAvatar = ref(null)
const avatarFile = ref(null)

onMounted(async () => {
  await loadProfile()
})

function getAvatarUrl() {
  if (previewAvatar.value) return previewAvatar.value
  
  if (profile.value.avatarUrl) {
    return profile.value.avatarUrl.startsWith('http') 
      ? profile.value.avatarUrl 
      : `http://localhost:8080${profile.value.avatarUrl}`
  }
  
  return 'https://ui-avatars.com/api/?name=' + encodeURIComponent(profile.value.username || 'User') + '&background=0D6EFD&color=fff'
}

async function loadProfile() {
  try {
    const response = await userApi.getProfile()
    profile.value = response.data
    form.value = {
      email: profile.value.email || '',
      displayName: profile.value.displayName || '',
      bio: profile.value.bio || '',
    }
  } catch (error) {
    toastStore.error('Không thể tải thông tin người dùng')
  }
}

function handleFileChange(event) {
  const file = event.target.files[0]
  if (file) {
    avatarFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      previewAvatar.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

async function handleDeleteAvatar() {
  if (confirm('Bạn có chắc muốn xóa ảnh đại diện?')) {
    try {
      await userApi.deleteAvatar()
      toastStore.success('Đã xóa ảnh đại diện')
      await loadProfile()
    } catch (error) {
      toastStore.error('Không thể xóa ảnh đại diện')
    }
  }
}

async function handleSubmit() {
  errors.value = {}
  isLoading.value = true

  try {
    // Upload avatar if changed
    if (avatarFile.value) {
      const formData = new FormData()
      formData.append('avatar', avatarFile.value)
      await userApi.uploadAvatar(formData)
    }

    // Update profile
    await userApi.updateProfile(form.value)
    
    toastStore.success('Đã cập nhật thông tin')
    await loadProfile()
    previewAvatar.value = null
    avatarFile.value = null
  } catch (error) {
    if (error.response?.data?.errors) {
      errors.value = error.response.data.errors
    } else {
      toastStore.error('Không thể cập nhật thông tin')
    }
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
</style>


