<template>
  <div class="settings-view">
    <div class="container py-4">
      <h2 class="mb-4">Cài đặt</h2>
      
      <div class="row">
        <div class="col-md-3">
          <div class="list-group">
            <router-link
              to="/settings/profile"
              class="list-group-item list-group-item-action"
              active-class="active"
            >
              <i class="bi bi-person me-2"></i>Hồ sơ
            </router-link>
            <router-link
              to="/settings/notifications"
              class="list-group-item list-group-item-action"
              active-class="active"
            >
              <i class="bi bi-bell me-2"></i>Thông báo
            </router-link>
            <router-link
              to="/settings/privacy"
              class="list-group-item list-group-item-action"
              active-class="active"
            >
              <i class="bi bi-shield-lock me-2"></i>Bảo mật
            </router-link>
          </div>
        </div>

        <div class="col-md-9">
          <div class="card">
            <div class="card-body">
              <RouterView />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
</style>


