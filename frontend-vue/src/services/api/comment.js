import apiClient from '@/services/axios'

export default {
  getCommentsByThread(threadId, params) {
    return apiClient.get('/api/comments', { params: { threadId, ...params } })
      .then(response => {
        // Backend returns { status, type, message, data: { comments } }
        if (response.data.status === 'ok' && response.data.data) {
          return { ...response, data: response.data.data.comments || [] }
        }
        return { ...response, data: [] }
      })
  },

  createComment(data) {
    return apiClient.post('/api/comments', data)
  },

  updateComment(id, data) {
    return apiClient.put(`/api/comments/${id}`, data)
  },

  deleteComment(id) {
    return apiClient.delete(`/api/comments/${id}`)
  },

  likeComment(id) {
    return apiClient.post(`/api/comments/${id}/like`)
  },

  unlikeComment(id) {
    return apiClient.delete(`/api/comments/${id}/like`)
  },
}


