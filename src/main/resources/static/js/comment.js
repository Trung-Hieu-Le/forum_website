$(document).ready(function() {
    // Constants
    const COMMENT_TRUNCATE_LENGTH = 250;
    
    // Function to render comment input component (Facebook style with textarea)
    window.renderCommentInput = function(threadId, userAuth) {
        // Only render if user is logged in
        if (!userAuth || !userAuth.username) {
            return '';
        }
        
        const avatar = userAuth.avatar 
            ? '/avatar/' + userAuth.avatar 
            : '/avatar/default-avatar.png';
        const username = userAuth.username || '';
        const placeholder = window.messages && window.messages.commentPlaceholder 
            ? window.messages.commentPlaceholder.replace('{0}', username)
            : `Comment as ${username}...`;
        const emojiTitle = window.messages?.commentEmojiButton || 'Emoji';
        const imageTitle = window.messages?.commentImageButton || 'Choose file';
        
        return `
            <div class="comment-input-component mt-3 pt-3 border-top" data-thread-id="${threadId}">
                <div class="d-flex align-items-start">
                    <div class="comment-avatar-wrapper me-2">
                        <img src="${avatar}" 
                             alt="Avatar" 
                             class="comment-avatar rounded-circle"
                             onerror="this.onerror=null;this.src='/avatar/default-avatar.png'">
                    </div>
                    <div class="comment-input-wrapper flex-grow-1 position-relative">
                        <div class="comment-textarea-container">
                            <textarea class="comment-textarea form-control" 
                                      placeholder="${placeholder}"
                                      data-thread-id="${threadId}"
                                      rows="1"></textarea>
                            <div class="comment-textarea-actions">
                                <button type="button" 
                                        class="comment-action-btn" 
                                        title="${emojiTitle}"
                                        data-bs-toggle="tooltip">
                                    <i class="far fa-smile"></i>
                                </button>
                                <button type="button" 
                                        class="comment-action-btn" 
                                        title="${imageTitle}"
                                        data-bs-toggle="tooltip">
                                    <i class="far fa-image"></i>
                                </button>
                                <input type="file" 
                                       class="comment-file-input d-none" 
                                       accept="image/*"
                                       data-thread-id="${threadId}">
                                <button type="button" 
                                        class="comment-submit-btn" 
                                        data-thread-id="${threadId}"
                                        disabled>
                                    <i class="fas fa-paper-plane"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    };

    // Function to render comment list
    window.renderCommentList = function(comments, threadId) {
        if (!comments || comments.length === 0) {
            return '';
        }

        let commentsHtml = '<div class="comment-list mt-3 pt-3 border-top" data-thread-id="' + threadId + '">';
        
        comments.forEach(function(comment) {
            const user = comment.user || {};
            const avatar = user.avatar ? '/avatar/' + user.avatar : '/avatar/default-avatar.png';
            const username = user.username || 'Unknown';
            const createdAt = comment.createdAt ? formatCommentDateTime(comment.createdAt) : '';
            const content = escapeHtml(comment.content || '');
            const shouldTruncate = content.length > COMMENT_TRUNCATE_LENGTH;
            const showMoreText = window.messages?.commentShowMore || 'Show more';
            const truncatedContent = shouldTruncate ? content.substring(0, COMMENT_TRUNCATE_LENGTH) + '...' : content;
            
            commentsHtml += `
                <div class="comment-item mb-3" data-comment-id="${comment.id}">
                    <div class="d-flex align-items-start">
                        <div class="comment-item-avatar me-2">
                            <img src="${avatar}" 
                                 alt="Avatar" 
                                 class="comment-avatar rounded-circle"
                                 onerror="this.onerror=null;this.src='/avatar/default-avatar.png'">
                        </div>
                        <div class="comment-item-content">
                            <div class="comment-item-header mb-1">
                                <strong class="comment-username">${username}</strong>
                                <small class="text-muted ms-2">${createdAt}</small>
                            </div>
                            <div class="comment-item-body" 
                                 data-comment-id="${comment.id}" 
                                 data-full-text="${content}"
                                 data-truncated-text="${truncatedContent}">${truncatedContent}</div>
                            ${shouldTruncate ? '<button class="comment-toggle-btn" data-comment-id="' + comment.id + '" data-expanded="false">' + showMoreText + '</button>' : ''}
                        </div>
                    </div>
                </div>
            `;
        });
        
        commentsHtml += '</div>';
        return commentsHtml;
    };

    // Helper function to format comment datetime
    function formatCommentDateTime(dateString) {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${day}/${month}/${year} ${hours}:${minutes}`;
    }

    // Helper function to escape HTML
    function escapeHtml(text) {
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

    // Make functions globally available
    window.formatCommentDateTime = formatCommentDateTime;
    window.escapeHtml = escapeHtml;

    // Auto-resize textarea
    $(document).on('input', '.comment-textarea', function() {
        const $textarea = $(this);
        const $submitBtn = $textarea.closest('.comment-input-component')
            .find('.comment-submit-btn');
        
        // Auto-resize textarea
        $textarea.css('height', 'auto');
        const scrollHeight = $textarea[0].scrollHeight;
        const maxHeight = 200; // Max height before scroll
        $textarea.css('height', Math.min(scrollHeight, maxHeight) + 'px');
        
        // Enable/disable submit button
        const hasContent = $textarea.val().trim().length > 0;
        $submitBtn.prop('disabled', !hasContent);
    });

    // Handle comment submit
    $(document).on('click', '.comment-submit-btn', function() {
        const $btn = $(this);
        const threadId = $btn.data('thread-id');
        const $component = $btn.closest('.comment-input-component');
        const $textarea = $component.find('.comment-textarea');
        const content = $textarea.val().trim();

        if (!content) {
            return;
        }

        // Disable button and show loading
        $btn.prop('disabled', true);
        const originalHtml = $btn.html();
        $btn.html('<span class="spinner-border spinner-border-sm"></span>');

        $.ajax({
            url: '/api/comments',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                content: content,
                threadId: parseInt(threadId)
            }),
            success: function(response) {
                if (response.status === 'ok') {
                    // Clear textarea and reset height
                    $textarea.val('');
                    $textarea.css('height', 'auto');
                    $btn.prop('disabled', true);
                    
                    // Reload comment list
                    loadComments(threadId);
                    
                    // Show success message
                    if (typeof showToast === 'function') {
                        const successMsg = window.messages?.commentSuccess || response.message || 'Comment posted!';
                        showToast('success', successMsg);
                    }
                } else {
                    if (typeof showToast === 'function') {
                        const errorMsg = window.messages?.commentError || response.message || 'An error occurred';
                        showToast('error', errorMsg);
                    }
                }
            },
            error: function(xhr) {
                const defaultError = window.messages?.commentError || 'Error posting comment';
                let errorMessage = defaultError;
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    errorMessage = xhr.responseJSON.message;
                }
                if (typeof showToast === 'function') {
                    showToast('error', errorMessage);
                }
            },
            complete: function() {
                $btn.html(originalHtml);
                const hasContent = $textarea.val().trim().length > 0;
                $btn.prop('disabled', !hasContent);
            }
        });
    });

    // Function to load comments for a thread
    window.loadComments = function(threadId) {
        $.ajax({
            url: '/api/comments?threadId=' + threadId,
            type: 'GET',
            success: function(response) {
                if (response.status === 'ok' && response.data && response.data.comments) {
                    const $postCard = $('.post-card[data-thread-id="' + threadId + '"]');
                    const $cardBody = $postCard.find('.card-body');
                    const $commentInputComponent = $postCard.find('.comment-input-component');
                    
                    // Remove existing comment list
                    $postCard.find('.comment-list').remove();
                    
                    // Render and insert comment list above comment input
                    if (typeof window.renderCommentList === 'function') {
                        const commentListHtml = window.renderCommentList(response.data.comments, threadId);
                        if (commentListHtml) {
                            if ($commentInputComponent.length > 0) {
                                $commentInputComponent.before(commentListHtml);
                            } else {
                                // If no input component, append to card body
                                $cardBody.append(commentListHtml);
                            }
                        }
                    }
                }
            },
            error: function(xhr) {
                console.error('Error loading comments:', xhr);
            }
        });
    };

    // Load comments when page loads (for existing posts)
    $(document).ready(function() {
        // Use setTimeout to ensure DOM is fully loaded
        setTimeout(function() {
            $('.post-card').each(function() {
                const threadId = $(this).data('thread-id') || $(this).attr('data-thread-id');
                if (threadId) {
                    window.loadComments(threadId);
                }
            });
        }, 100);
    });

    // Handle emoji button click (placeholder for future emoji picker)
    $(document).on('click', '.comment-action-btn:has(.fa-smile)', function(e) {
        e.preventDefault();
        // TODO: Implement emoji picker
        const $textarea = $(this).closest('.comment-input-component').find('.comment-textarea');
        $textarea.focus();
    });

    // Handle file button click
    $(document).on('click', '.comment-action-btn:has(.fa-image)', function(e) {
        e.preventDefault();
        const $component = $(this).closest('.comment-input-component');
        const $fileInput = $component.find('.comment-file-input');
        $fileInput.click();
    });

    // Handle file selection
    $(document).on('change', '.comment-file-input', function() {
        const file = this.files[0];
        if (file) {
            // TODO: Implement file upload and preview
            if (typeof showToast === 'function') {
                const uploadMsg = window.messages?.commentUploadDeveloping || 'File upload feature is under development';
                showToast('info', uploadMsg);
            }
        }
    });

    // Handle expand/collapse comment
    $(document).on('click', '.comment-toggle-btn', function() {
        const $btn = $(this);
        const commentId = $btn.data('comment-id');
        const isExpanded = $btn.data('expanded') === true;
        const $commentBody = $(`.comment-item-body[data-comment-id="${commentId}"]`);
        const showMoreText = window.messages?.commentShowMore || 'Show more';
        const showLessText = window.messages?.commentShowLess || 'Show less';
        const fullText = $commentBody.data('full-text');
        const truncatedText = $commentBody.data('truncated-text');

        if (isExpanded) {
            // Collapse - show truncated
            $commentBody.html(truncatedText);
            $btn.text(showMoreText);
            $btn.data('expanded', false);
        } else {
            // Expand - show full
            $commentBody.html(fullText);
            $btn.text(showLessText);
            $btn.data('expanded', true);
        }
    });
});
