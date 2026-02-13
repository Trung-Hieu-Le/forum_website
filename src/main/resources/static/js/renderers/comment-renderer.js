/**
 * Comment Renderer
 * Centralized rendering logic for comments
 */

const CommentRenderer = {
    /**
     * Get truncate length from constants or use default
     */
    get TRUNCATE_LENGTH() {
        return window.AppConstants 
            ? window.AppConstants.COMMENT.TRUNCATE_LENGTH 
            : 250;
    },

    /**
     * Render a list of comments
     * @param {Array} comments - Array of comment objects
     * @param {number} threadId - Thread ID
     * @param {Object} options - Rendering options
     * @returns {string} HTML string for comments list
     */
    renderList(comments, threadId, options = {}) {
        if (!comments || comments.length === 0) {
            return '';
        }

        const {
            messages = {},
            truncateLength = this.TRUNCATE_LENGTH
        } = options;

        let commentsHtml = `<div class="comment-list mt-3 pt-3 border-top" data-thread-id="${threadId}">`;
        
        comments.forEach((comment) => {
            commentsHtml += this.renderItem(comment, { messages, truncateLength });
        });
        
        commentsHtml += '</div>';
        return commentsHtml;
    },

    /**
     * Render a single comment item
     * @param {Object} comment - Comment object
     * @param {Object} options - Rendering options
     * @returns {string} HTML string for comment item
     */
    renderItem(comment, options = {}) {
        const {
            messages = {},
            truncateLength = this.TRUNCATE_LENGTH
        } = options;

        const user = comment.user || comment.author || {};
        
        // Use utilities if available
        const avatar = window.AvatarUtils 
            ? window.AvatarUtils.getAvatarUrl(user) 
            : '/avatar/' + (user.avatar || 'default-avatar.png');
        
        const username = user.username || user.fullname || 'Unknown';
        
        const createdAt = comment.createdAt && window.TimeUtils
            ? window.TimeUtils.formatRelativeTime(comment.createdAt, messages)
            : this._formatRelativeTime(comment.createdAt);
        
        const escapeHtml = window.HtmlUtils 
            ? window.HtmlUtils.escapeHtml.bind(window.HtmlUtils)
            : this._escapeHtml;
        
        const content = escapeHtml(comment.content || '');
        
        // Truncation logic
        const shouldTruncate = content.length > truncateLength;
        const truncatedContent = shouldTruncate 
            ? content.substring(0, truncateLength) + '...' 
            : content;
        
        const showMoreText = messages.commentShowMore || 'Show more';
        const toggleButton = shouldTruncate 
            ? `<button class="comment-toggle-btn" data-comment-id="${comment.id}" data-expanded="false">${showMoreText}</button>` 
            : '';

        return `
            <div class="comment-item mb-3" data-comment-id="${comment.id}">
                <div class="d-flex align-items-start">
                    <div class="comment-item-avatar me-2">
                        <img src="${avatar}" 
                             alt="Avatar" 
                             class="comment-avatar rounded-circle"
                             style="width: 40px; height: 40px; object-fit: cover;"
                             onerror="this.onerror=null;this.src='/avatar/default-avatar.png'">
                    </div>
                    <div class="comment-item-content">
                        <div class="comment-item-header mb-1">
                            <strong class="comment-username">${escapeHtml(username)}</strong>
                            <small class="text-muted ms-2">
                                <i class="far fa-clock"></i> ${createdAt}
                            </small>
                        </div>
                        <div class="comment-item-body" 
                             data-comment-id="${comment.id}" 
                             data-full-text="${content}"
                             data-truncated-text="${truncatedContent}">${truncatedContent}</div>
                        ${toggleButton}
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Render empty comments state
     * @param {Object} messages - i18n messages
     * @returns {string} HTML for empty state
     */
    renderEmptyState(messages = {}) {
        const emptyMessage = messages.noComments || 'No comments yet.';
        
        return `
            <div class="text-center text-muted py-4">
                <i class="fa fa-comments-o fa-3x mb-3"></i>
                <p>${emptyMessage}</p>
            </div>
        `;
    },

    /**
     * Render loading state for comments
     * @param {Object} messages - i18n messages
     * @returns {string} HTML for loading state
     */
    renderLoadingState(messages = {}) {
        const loadingMessage = messages.loadingComments || 'Loading comments...';
        
        if (window.UiUtils) {
            return window.UiUtils.renderLoadingSpinner(loadingMessage);
        }
        
        return `
            <div class="text-center text-muted py-4">
                <div class="spinner-border" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="mt-2">${loadingMessage}</p>
            </div>
        `;
    },

    /**
     * Render error state for comments
     * @param {Object} messages - i18n messages
     * @returns {string} HTML for error state
     */
    renderErrorState(messages = {}) {
        const errorMessage = messages.errorLoadComments || 'Unable to load comments.';
        
        return `
            <div class="alert alert-danger">
                <i class="fa fa-exclamation-circle"></i>
                ${errorMessage}
            </div>
        `;
    },

    /**
     * Fallback: Format relative time
     * @param {string} timestamp - ISO date string
     * @returns {string} Relative time string
     */
    _formatRelativeTime(timestamp) {
        if (!timestamp) return '';
        
        const date = new Date(timestamp);
        const now = new Date();
        const diff = Math.floor((now - date) / 1000); // seconds

        if (diff < 60) return 'Just now';
        if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
        if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
        if (diff < 604800) return `${Math.floor(diff / 86400)} days ago`;
        
        return date.toLocaleDateString();
    },

    /**
     * Fallback: Escape HTML
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    _escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
};

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.CommentRenderer = CommentRenderer;
}

// Support module export if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CommentRenderer;
}

