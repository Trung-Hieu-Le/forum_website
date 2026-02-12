<template>
  <div class="home-view">
    <div class="container py-4">
      <div class="row">
        <!-- Sidebar -->
        <div class="col-md-3">
          <div class="card mb-3">
            <div class="card-header">
              <h5 class="mb-0">Chủ đề</h5>
            </div>
            <ul class="list-group list-group-flush">
              <li
                v-for="topic in topics"
                :key="topic.id"
                class="list-group-item"
                :class="{ active: selectedTopic === topic.id }"
                @click="selectTopic(topic.id)"
                style="cursor: pointer"
              >
                {{ topic.name }}
              </li>
            </ul>
          </div>
        </div>

        <!-- Main content -->
        <div class="col-md-9">
          <!-- Create thread button -->
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h2>Bài viết</h2>
            <button
              v-if="isAuthenticated"
              class="btn btn-primary"
              @click="showCreateThreadModal"
            >
              <i class="bi bi-plus-circle me-2"></i>Tạo bài viết
            </button>
          </div>

          <!-- Threads list -->
          <LoadingSpinner v-if="isLoading" message="Đang tải..." />
          
          <div v-else-if="threads.length === 0" class="alert alert-info">
            Chưa có bài viết nào
          </div>

          <div v-else>
            <div
              v-for="thread in threads"
              :key="thread.id"
              class="card mb-3 thread-card"
              @click="goToThread(thread.id)"
            >
              <div class="card-body">
                <div class="d-flex">
                  <img
                    :src="getAvatarUrl(thread.author)"
                    alt="Avatar"
                    class="rounded-circle me-3"
                    width="48"
                    height="48"
                  />
                  <div class="flex-grow-1">
                    <h5 class="card-title mb-1">{{ thread.title }}</h5>
                    <p class="text-muted small mb-2">
                      Bởi {{ thread.author?.username }} • {{ formatDate(thread.createdAt) }}
                    </p>
                    <div class="thread-content" v-html="thread.content"></div>
                    <div class="mt-2">
                      <span class="badge bg-secondary me-2">
                        {{ thread.topic?.name }}
                      </span>
                      <span class="text-muted small">
                        <i class="bi bi-chat me-1"></i>{{ thread.commentCount || 0 }} bình luận
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Pagination -->
            <nav v-if="totalPages > 1">
              <ul class="pagination justify-content-center">
                <li class="page-item" :class="{ disabled: currentPage === 0 }">
                  <a class="page-link" @click="changePage(currentPage - 1)">Trước</a>
                </li>
                <li
                  v-for="page in totalPages"
                  :key="page"
                  class="page-item"
                  :class="{ active: currentPage === page - 1 }"
                >
                  <a class="page-link" @click="changePage(page - 1)">{{ page }}</a>
                </li>
                <li class="page-item" :class="{ disabled: currentPage === totalPages - 1 }">
                  <a class="page-link" @click="changePage(currentPage + 1)">Sau</a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import threadApi from '@/services/api/thread'
import topicApi from '@/services/api/topic'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const router = useRouter()
const authStore = useAuthStore()

const threads = ref([])
const topics = ref([])
const selectedTopic = ref(null)
const isLoading = ref(false)
const currentPage = ref(0)
const totalPages = ref(0)

const isAuthenticated = computed(() => authStore.isAuthenticated)

onMounted(async () => {
  await loadTopics()
  await loadThreads()
})

async function loadTopics() {
  try {
    const response = await topicApi.getTopics()
    topics.value = response.data
  } catch (error) {
    console.error('Failed to load topics:', error)
  }
}

async function loadThreads() {
  isLoading.value = true
  try {
    const params = {
      page: currentPage.value,
      size: 10,
    }
    if (selectedTopic.value) {
      params.topicId = selectedTopic.value
    }
    const response = await threadApi.getThreads(params)
    threads.value = response.data.content || response.data
    totalPages.value = response.data.totalPages || 1
  } catch (error) {
    console.error('Failed to load threads:', error)
  } finally {
    isLoading.value = false
  }
}

function selectTopic(topicId) {
  selectedTopic.value = selectedTopic.value === topicId ? null : topicId
  currentPage.value = 0
  loadThreads()
}

function changePage(page) {
  if (page >= 0 && page < totalPages.value) {
    currentPage.value = page
    loadThreads()
  }
}

function goToThread(id) {
  router.push(`/thread/${id}`)
}

function showCreateThreadModal() {
  // TODO: Implement create thread modal
  alert('Tính năng đang phát triển')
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
  const now = new Date()
  const diff = now - date
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 7) {
    return date.toLocaleDateString('vi-VN')
  } else if (days > 0) {
    return `${days} ngày trước`
  } else if (hours > 0) {
    return `${hours} giờ trước`
  } else if (minutes > 0) {
    return `${minutes} phút trước`
  } else {
    return 'Vừa xong'
  }
}
</script>

<style scoped>
.thread-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.thread-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.thread-content {
  max-height: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.list-group-item.active {
  background-color: #0d6efd;
  border-color: #0d6efd;
}

.page-link {
  cursor: pointer;
}
</style>


