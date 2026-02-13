/**
 * Thread Detail Page Script
 * Handles thread detail page functionality
 */

$(document).ready(function() {
    // Get thread data from window
    const threadId = window.threadId;
    const isAuthenticated = window.isAuthenticated || false;
    const messages = window.threadMessages || window.messages || {};

    if (!threadId) {
        console.error('Thread ID not found');
        return;
    }

    // Load comments when page loads
    loadComments();

    /**
     * Load comments for current thread
     */
    function loadComments() {
        const messagesForRequest = messages;
        
        $.ajax({
            url: '/api/comments',
            type: 'GET',
            data: { threadId: threadId },
            success: function(response) {
                if (response.status === 'ok' && response.data && response.data.comments) {
                    renderComments(response.data.comments);
                } else {
                    showNoComments();
                }
            },
            error: function() {
                showErrorState();
            }
        });
    }

    /**
     * Render comments list
     * @param {Array} comments - Array of comment objects
     */
    function renderComments(comments) {
        if (!comments || comments.length === 0) {
            showNoComments();
            return;
        }

        $('#comment-count').text(comments.length);

        // Use CommentRenderer if available
        if (window.CommentRenderer) {
            let html = '';
            comments.forEach((comment, index) => {
                const isLast = index === comments.length - 1;
                const commentHtml = window.CommentRenderer.renderItem(comment, { 
                    messages: messages 
                });
                // Add border-bottom if not last
                if (!isLast) {
                    html += commentHtml.replace('class="comment-item mb-3"', 
                        'class="comment-item mb-3 pb-3 border-bottom"');
                } else {
                    html += commentHtml;
                }
            });
            $('#comments-container').html(html);
        } else {
            // Fallback rendering
            let html = '';
            comments.forEach((comment, index) => {
                const user = comment.author || comment.user || {};
                const avatar = window.AvatarUtils 
                    ? window.AvatarUtils.getAvatarUrl(user)
                    : '/avatar/' + (user.avatar || 'default-avatar.png');
                const username = user.fullname || user.username || 'Unknown';
                const createdAt = formatDate(comment.createdAt);
                const isLast = index === comments.length - 1;

                html += `
                    <div class="comment-item mb-3 pb-3 ${!isLast ? 'border-bottom' : ''}" 
                         id="comment-${comment.id}">
                        <div class="d-flex align-items-start">
                            <img src="${avatar}" 
                                 alt="Avatar" 
                                 class="rounded-circle me-3"
                                 style="width: 40px; height: 40px; object-fit: cover;"
                                 onerror="this.onerror=null;this.src='/avatar/default-avatar.png'">
                            <div class="flex-grow-1">
                                <div class="d-flex justify-content-between align-items-center mb-2">
                                    <div>
                                        <strong>${escapeHtml(username)}</strong>
                                        <small class="text-muted ms-2">
                                            <i class="fa fa-clock-o"></i>
                                            ${createdAt}
                                        </small>
                                    </div>
                                </div>
                                <div class="comment-content">${comment.content}</div>
                            </div>
                        </div>
                    </div>
                `;
            });

            $('#comments-container').html(html);
        }

        // Scroll to comment if hash is present
        scrollToCommentIfNeeded();
    }

    /**
     * Show no comments message
     */
    function showNoComments() {
        $('#comment-count').text('0');
        
        if (window.CommentRenderer) {
            $('#comments-container').html(
                window.CommentRenderer.renderEmptyState(messages)
            );
        } else {
            $('#comments-container').html(`
                <div class="text-center text-muted py-4">
                    <i class="fa fa-comments-o fa-3x mb-3"></i>
                    <p>${messages.noComments || 'No comments yet.'}</p>
                </div>
            `);
        }
    }

    /**
     * Show error state
     */
    function showErrorState() {
        if (window.CommentRenderer) {
            $('#comments-container').html(
                window.CommentRenderer.renderErrorState(messages)
            );
        } else {
            $('#comments-container').html(`
                <div class="alert alert-danger">
                    <i class="fa fa-exclamation-circle"></i>
                    ${messages.errorLoadComments || 'Unable to load comments.'}
                </div>
            `);
        }
    }

    /**
     * Scroll to comment if hash is present in URL
     */
    function scrollToCommentIfNeeded() {
        if (window.location.hash) {
            setTimeout(() => {
                const commentId = window.location.hash;
                const commentElement = $(commentId);
                if (commentElement.length && window.UiUtils) {
                    window.UiUtils.scrollTo(commentElement, 100);
                    window.UiUtils.highlightElement(commentElement, 2000, 'highlight-comment');
                } else if (commentElement.length) {
                    commentElement[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
                    commentElement.addClass('highlight-comment');
                    setTimeout(() => {
                        commentElement.removeClass('highlight-comment');
                    }, 2000);
                }
            }, 300);
        }
    }

    /**
     * Format date using TimeUtils or fallback
     * @param {string} dateString - ISO date string
     * @returns {string} Formatted date
     */
    function formatDate(dateString) {
        if (window.TimeUtils) {
            return window.TimeUtils.formatRelativeTime(dateString, messages);
        }
        const date = new Date(dateString);
        return date.toLocaleDateString();
    }

    /**
     * Escape HTML (fallback)
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    function escapeHtml(text) {
        if (window.HtmlUtils) {
            return window.HtmlUtils.escapeHtml(text);
        }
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

    // Export functions for external use
    window.threadDetailPage = {
        loadComments: loadComments,
        renderComments: renderComments,
        threadId: threadId,
        isAuthenticated: isAuthenticated
    };
});

