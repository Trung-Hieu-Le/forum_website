/**
 * Thread Card Renderer
 * Centralized rendering logic for thread cards
 */

const ThreadCardRenderer = {
    /**
     * Render a thread card
     * @param {Object} thread - Thread object
     * @param {Object} options - Rendering options
     * @returns {string} HTML string for thread card
     */
    render(thread, options = {}) {
        const {
            showCommentInput = false,
            messages = {}
        } = options;

        const user = thread.user || thread.author || {};
        const topic = thread.topic || {};
        
        // Use utilities if available
        const avatar = window.AvatarUtils 
            ? window.AvatarUtils.getAvatarUrl(user) 
            : '/avatar/' + (user.avatar || 'default-avatar.png');
        
        const username = user.username || 'Unknown';
        
        const createdAt = thread.createdAt && window.TimeUtils
            ? window.TimeUtils.formatFullDateTime(thread.createdAt)
            : this._formatDateTime(thread.createdAt);
        
        const escapeHtml = window.HtmlUtils 
            ? window.HtmlUtils.escapeHtml.bind(window.HtmlUtils)
            : this._escapeHtml;
        
        const canEdit = window.userAuth && window.userAuth.id === user.id;

        // Render thread actions dropdown
        const actionsDropdown = this._renderActions(thread.id, canEdit, messages);
        
        // Render comment input if requested
        const commentInput = showCommentInput && window.userAuth 
            ? this._renderCommentInput(thread.id, messages) 
            : '';

        return `
            <div class="post-card card mb-3 shadow-sm" data-thread-id="${thread.id}">
                <div class="card-body">
                    <!-- Post Header -->
                    <div class="post-header d-flex align-items-center justify-content-between mb-3">
                        <div class="d-flex align-items-center">
                            <img src="${avatar}" 
                                 alt="Avatar" 
                                 class="post-avatar rounded-circle me-3"
                                 style="width: 48px; height: 48px; object-fit: cover;"
                                 onerror="this.onerror=null;this.src='/avatar/default-avatar.png'">
                            <div>
                                <h6 class="mb-0 post-username">${escapeHtml(username)}</h6>
                                <small class="text-muted post-time">${createdAt}</small>
                            </div>
                        </div>
                        ${actionsDropdown}
                    </div>
                    
                    <!-- Post Title -->
                    <h5 class="post-title mb-2">
                        <a href="/thread/${thread.id}" 
                           class="text-decoration-none text-dark thread-title-link hover-underline">
                            ${escapeHtml(thread.title || '')}
                        </a>
                    </h5>
                    
                    <!-- Post Content -->
                    <div class="post-content mb-2">${thread.content || ''}</div>
                    
                    <!-- Post Footer -->
                    <div class="post-footer mt-3 pt-2 border-top">
                        <span class="badge bg-secondary">${escapeHtml(topic.name || '')}</span>
                    </div>
                    
                    ${commentInput}
                </div>
            </div>
        `;
    },

    /**
     * Render thread actions dropdown
     * @param {number} threadId - Thread ID
     * @param {boolean} canEdit - Whether user can edit
     * @param {Object} messages - i18n messages
     * @returns {string} HTML for actions dropdown
     */
    _renderActions(threadId, canEdit, messages) {
        if (!canEdit) {
            return '';
        }

        const editText = messages.threadEditButton || 'Edit';
        const deleteText = messages.threadDeleteButton || 'Delete';

        return `
            <div class="dropdown">
                <button class="btn btn-sm btn-link text-muted p-0" 
                        type="button" 
                        id="threadActions${threadId}"
                        data-bs-toggle="dropdown" 
                        aria-expanded="false">
                    <i class="fas fa-ellipsis-h"></i>
                </button>
                <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="threadActions${threadId}">
                    <li>
                        <a class="dropdown-item edit-thread-btn" 
                           href="#" 
                           data-thread-id="${threadId}">
                            <i class="fas fa-edit me-2"></i>
                            ${editText}
                        </a>
                    </li>
                    <li><hr class="dropdown-divider"></li>
                    <li>
                        <a class="dropdown-item text-danger delete-thread-btn" 
                           href="#" 
                           data-thread-id="${threadId}">
                            <i class="fas fa-trash me-2"></i>
                            ${deleteText}
                        </a>
                    </li>
                </ul>
            </div>
        `;
    },

    /**
     * Render comment input component
     * @param {number} threadId - Thread ID
     * @param {Object} messages - i18n messages
     * @returns {string} HTML for comment input
     */
    _renderCommentInput(threadId, messages) {
        if (!window.userAuth) {
            return '';
        }

        const avatar = window.AvatarUtils 
            ? window.AvatarUtils.getAvatarUrl(window.userAuth) 
            : '/avatar/' + (window.userAuth.avatar || 'default-avatar.png');
        
        const placeholder = messages.commentPlaceholder 
            ? messages.commentPlaceholder.replace('{0}', window.userAuth.username)
            : `Comment as ${window.userAuth.username}...`;

        const emojiTitle = messages.commentEmojiButton || 'Emoji';
        const imageTitle = messages.commentImageButton || 'Choose file';

        return `
            <div class="comment-input-component mt-3 pt-3 border-top" data-thread-id="${threadId}">
                <div class="d-flex align-items-start">
                    <div class="comment-avatar-wrapper me-2">
                        <img src="${avatar}" 
                             alt="Avatar" 
                             class="comment-avatar rounded-circle"
                             style="width: 32px; height: 32px; object-fit: cover;"
                             onerror="this.onerror=null;this.src='/avatar/default-avatar.png'">
                    </div>
                    <div class="comment-input-wrapper flex-grow-1 position-relative">
                        <div class="comment-textarea-container">
                            <textarea class="comment-textarea form-control" 
                                      placeholder="${this._escapeHtml(placeholder)}"
                                      data-thread-id="${threadId}"
                                      rows="1"></textarea>
                            <div class="comment-textarea-actions">
                                <button type="button" class="comment-action-btn" title="${emojiTitle}">
                                    <i class="far fa-smile"></i>
                                </button>
                                <button type="button" class="comment-action-btn" title="${imageTitle}">
                                    <i class="far fa-image"></i>
                                </button>
                                <input type="file" class="comment-file-input d-none" accept="image/*" data-thread-id="${threadId}">
                                <button type="button" class="comment-submit-btn" data-thread-id="${threadId}" disabled>
                                    <i class="fas fa-paper-plane"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    /**
     * Fallback: Format datetime
     * @param {string} dateString - ISO date string
     * @returns {string} Formatted date
     */
    _formatDateTime(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${day}/${month}/${year} ${hours}:${minutes}`;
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
    window.ThreadCardRenderer = ThreadCardRenderer;
}

// Support module export if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThreadCardRenderer;
}

