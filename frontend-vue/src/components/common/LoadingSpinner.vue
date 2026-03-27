<template>
  <div class="loading-spinner text-center py-5">
    <div class="spinner-border" :class="`text-${color}`" role="status">
      <span class="visually-hidden">Loading...</span>
    </div>
    <p v-if="message" class="mt-2 text-muted">{{ message }}</p>
  </div>
</template>

<script setup>
defineProps({
  color: {
    type: String,
    default: 'primary',
  },
  message: {
    type: String,
    default: '',
  },
})
</script>

<style scoped>
.loading-spinner {
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
</style>


