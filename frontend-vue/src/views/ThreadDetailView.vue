<template>
  <div class="thread-detail-view">
    <div class="container py-4">
      <LoadingSpinner v-if="isLoading" message="Đang tải..." />

      <div v-else-if="thread">
        <!-- Thread content -->
        <div class="card mb-4">
          <div class="card-body">
            <h1 class="mb-3">{{ thread.title }}</h1>
            <div class="d-flex align-items-center mb-3">
              <img
                :src="getAvatarUrl(thread.author)"
                alt="Avatar"
                class="rounded-circle me-3"
                width="48"
                height="48"
              />
              <div>
                <div class="fw-bold">{{ thread.author?.username }}</div>
                <div class="text-muted small">{{ formatDate(thread.createdAt) }}</div>
              </div>
            </div>
            <div class="thread-content" v-html="thread.content"></div>
            <div class="mt-3">
              <span class="badge bg-secondary">{{ thread.topic?.name }}</span>
            </div>
          </div>
        </div>

        <!-- Comments section -->
        <div class="card">
          <div class="card-header">
            <h4 class="mb-0">Bình luận ({{ comments.length }})</h4>
          </div>
          <div class="card-body">
            <!-- Comment form -->
            <div v-if="isAuthenticated" class="mb-4">
              <form @submit.prevent="handleSubmitComment">
                <div class="mb-3">
                  <textarea
                    v-model="commentForm.content"
                    class="form-control"
                    rows="3"
                    placeholder="Viết bình luận..."
                    required
                  ></textarea>
                </div>
                <button
                  type="submit"
                  class="btn btn-primary"
                  :disabled="isSubmitting"
                >
                  <span v-if="isSubmitting" class="spinner-border spinner-border-sm me-2"></span>
                  Gửi bình luận
                </button>
              </form>
            </div>
            <div v-else class="alert alert-info">
              <router-link to="/auth/login">Đăng nhập</router-link> để bình luận
            </div>

            <!-- Comments list -->
            <div v-if="comments.length > 0">
              <div
                v-for="comment in comments"
                :key="comment.id"
                class="comment-item border-bottom pb-3 mb-3"
              >
                <div class="d-flex">
                  <img
                    :src="getAvatarUrl(comment.author)"
                    alt="Avatar"
                    class="rounded-circle me-3"
                    width="40"
                    height="40"
                  />
                  <div class="flex-grow-1">
                    <div class="fw-bold">{{ comment.author?.username }}</div>
                    <div class="text-muted small mb-2">
                      {{ formatDate(comment.createdAt) }}
                    </div>
                    <div v-html="comment.content"></div>
                  </div>
                </div>
              </div>
            </div>
            <div v-else class="text-center text-muted py-4">
              Chưa có bình luận nào
            </div>
          </div>
        </div>
      </div>

      <div v-else class="alert alert-danger">
        Không tìm thấy bài viết
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useToastStore } from '@/stores/toast'
import threadApi from '@/services/api/thread'
import commentApi from '@/services/api/comment'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const authStore = useAuthStore()
const toastStore = useToastStore()

const thread = ref(null)
const comments = ref([])
const isLoading = ref(false)
const isSubmitting = ref(false)
const commentForm = ref({
  content: '',
})

const isAuthenticated = computed(() => authStore.isAuthenticated)

onMounted(async () => {
  await loadThread()
  await loadComments()
})

async function loadThread() {
  isLoading.value = true
  try {
    const response = await threadApi.getThreadById(route.params.id)
    thread.value = response.data
  } catch (error) {
    toastStore.error('Không thể tải bài viết')
  } finally {
    isLoading.value = false
  }
}

async function loadComments() {
  try {
    const response = await commentApi.getCommentsByThread(route.params.id)
    comments.value = response.data.content || response.data
  } catch (error) {
    console.error('Failed to load comments:', error)
  }
}

async function handleSubmitComment() {
  isSubmitting.value = true
  try {
    await commentApi.createComment({
      threadId: route.params.id,
      content: commentForm.value.content,
    })
    
    toastStore.success('Đã gửi bình luận')
    commentForm.value.content = ''
    await loadComments()
  } catch (error) {
    toastStore.error('Không thể gửi bình luận')
  } finally {
    isSubmitting.value = false
  }
}

function getAvatarUrl(author) {
  if (!author) return 'https://ui-avatars.com/api/?name=User&background=0D6EFD&color=fff'
  
  if (author.avatarUrl) {
    return author.avatarUrl.startsWith('http') 
      ? author.avatarUrl 
      : `http://localhost:8080${author.avatarUrl}`
  }
  
  return 'https://ui-avatars.com/api/?name=' + encodeURIComponent(author.username || 'User') + '&background=0D6EFD&color=fff'
}

function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleString('vi-VN')
}
</script>

<style scoped>
.thread-content {
  font-size: 1.1rem;
  line-height: 1.8;
}

.comment-item:last-child {
  border-bottom: none !important;
  padding-bottom: 0 !important;
  margin-bottom: 0 !important;
}
</style>


