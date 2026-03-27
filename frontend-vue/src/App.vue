<template>
  <div id="app">
    <AppHeader v-if="!isAuthPage" />
    <main class="main-content">
      <RouterView />
    </main>
    <AppFooter v-if="!isAuthPage" />
    <Toast />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/layout/AppHeader.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import Toast from '@/components/common/Toast.vue'

const route = useRoute()

const isAuthPage = computed(() => {
  return route.path.startsWith('/auth')
})
</script>

<style scoped>
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.main-content {
  flex: 1;
  padding-top: 70px;
}
</style>


