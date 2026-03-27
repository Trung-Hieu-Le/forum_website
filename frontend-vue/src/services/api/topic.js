import apiClient from '@/services/axios'

export default {
  getTopics() {
    return apiClient.get('/api/topics')
      .then(response => {
        // Backend returns { status, type, message, data: { topics } }
        if (response.data.status === 'ok' && response.data.data) {
          return { ...response, data: response.data.data.topics }
        }
        return response
      })
  },

  getTopicById(id) {
    return apiClient.get(`/api/topics/${id}`)
  },
}


