<template>
  <div class="toast-container position-fixed top-0 end-0 p-3" style="z-index: 9999">
    <transition-group name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="toast show"
        :class="`bg-${toast.type}`"
        role="alert"
      >
        <div class="toast-body text-white d-flex justify-content-between align-items-center">
          <span>{{ toast.message }}</span>
          <button
            type="button"
            class="btn-close btn-close-white"
            @click="hideToast(toast.id)"
          ></button>
        </div>
      </div>
    </transition-group>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useToastStore } from '@/stores/toast'

const toastStore = useToastStore()
const toasts = computed(() => toastStore.toasts)

function hideToast(id) {
  toastStore.hide(id)
}
</script>

<style scoped>
.toast {
  margin-bottom: 0.5rem;
  min-width: 300px;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  transform: translateX(100%);
  opacity: 0;
}

.toast-leave-to {
  transform: translateX(100%);
  opacity: 0;
}
</style>


