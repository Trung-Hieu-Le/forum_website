<template>
  <header class="app-header fixed-top">
    <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
      <div class="container">
        <router-link to="/" class="navbar-brand d-flex align-items-center">
          <span class="fw-bold fs-4">🗨️ Forum</span>
        </router-link>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarNav">
          <ul class="navbar-nav ms-auto align-items-center">
            <li class="nav-item">
              <router-link to="/" class="nav-link">Trang chủ</router-link>
            </li>

            <template v-if="isAuthenticated">
              <li class="nav-item dropdown">
                <a
                  class="nav-link dropdown-toggle d-flex align-items-center"
                  href="#"
                  id="userDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                >
                  <img
                    :src="userAvatar"
                    alt="Avatar"
                    class="rounded-circle me-2"
                    width="32"
                    height="32"
                  />
                  <span>{{ userName }}</span>
                </a>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li>
                    <router-link to="/settings/profile" class="dropdown-item">
                      <i class="bi bi-person me-2"></i>Hồ sơ
                    </router-link>
                  </li>
                  <li>
                    <router-link to="/settings" class="dropdown-item">
                      <i class="bi bi-gear me-2"></i>Cài đặt
                    </router-link>
                  </li>
                  <li><hr class="dropdown-divider" /></li>
                  <li>
                    <a href="#" class="dropdown-item" @click.prevent="handleLogout">
                      <i class="bi bi-box-arrow-right me-2"></i>Đăng xuất
                    </a>
                  </li>
                </ul>
              </li>
            </template>

            <template v-else>
              <li class="nav-item">
                <router-link to="/auth/login" class="nav-link">Đăng nhập</router-link>
              </li>
              <li class="nav-item">
                <router-link to="/auth/register" class="btn btn-primary ms-2">
                  Đăng ký
                </router-link>
              </li>
            </template>
          </ul>
        </div>
      </div>
    </nav>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const isAuthenticated = computed(() => authStore.isAuthenticated)
const userName = computed(() => authStore.user?.username || 'User')
const userAvatar = computed(() => {
  if (authStore.user?.avatarUrl) {
    return authStore.user.avatarUrl.startsWith('http') 
      ? authStore.user.avatarUrl 
      : `http://localhost:8080${authStore.user.avatarUrl}`
  }
  return 'https://ui-avatars.com/api/?name=' + encodeURIComponent(userName.value) + '&background=0D6EFD&color=fff'
})

async function handleLogout() {
  await authStore.logout()
  router.push('/auth/login')
}
</script>

<style scoped>
.app-header {
  z-index: 1000;
}

.navbar {
  padding: 0.75rem 0;
}

.navbar-brand img {
  object-fit: contain;
}

.nav-link {
  padding: 0.5rem 1rem;
  transition: color 0.3s;
}

.nav-link:hover {
  color: #0d6efd;
}

.dropdown-menu {
  min-width: 200px;
}
</style>


