$(document).ready(function() {
    // Initialize Quill editor only if element exists (user is logged in)
    var quill = null;
    if ($('#post-editor').length > 0) {
        quill = initQuillEditor('#post-editor');
    }

    // Handle form submission (only if form exists)
    $('#create-post-form').on('submit', function(e) {
        e.preventDefault();
        
        const title = $('#post-title').val().trim();
        const content = getQuillContent(quill);
        const topicId = $('#post-topic').val();
        
        if (!title) {
            showToast('error', window.messages ? window.messages.postValidationTitleRequired : 'Please enter post title');
            return;
        }
        
        if (!topicId) {
            showToast('error', window.messages ? window.messages.postValidationTopicRequired : 'Please select a topic');
            return;
        }
        
        // Disable submit button
        const submitBtn = $('#submit-post-btn');
        const submitLoadingText = window.messages ? window.messages.postSubmitLoading : 'Posting...';
        submitBtn.prop('disabled', true);
        submitBtn.html('<span class="spinner-border spinner-border-sm me-2"></span>' + submitLoadingText);
        
        $.ajax({
            url: '/api/threads',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                title: title,
                content: content,
                topicId: parseInt(topicId)
            }),
            success: function(response) {
                if (response.status === 'ok') {
                    // Clear form
                    $('#post-title').val('');
                    clearQuillContent(quill);
                    $('#post-topic').val('');
                    
                    // Reload posts via AJAX
                    reloadPosts();
                    
                    const successMessage = window.messages ? window.messages.postSuccess : 'Post created successfully!';
                    showToast('success', response.message || successMessage);
                } else {
                    const errorMessage = window.messages ? window.messages.postError : 'An error occurred';
                    showToast('error', response.message || errorMessage);
                }
            },
            error: function(xhr) {
                let errorMessage = window.messages ? window.messages.postErrorCreate : 'An error occurred while creating post';
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    errorMessage = xhr.responseJSON.message;
                }
                showToast('error', errorMessage);
            },
            complete: function() {
                const submitText = window.messages ? window.messages.postSubmit : 'Post';
                submitBtn.prop('disabled', false);
                submitBtn.html('<i class="fas fa-paper-plane me-2"></i>' + submitText);
            }
        });
    });
    
    // Function to reload posts via AJAX
    window.reloadPosts = function() {
        $.ajax({
            url: '/api/threads?page=0',
            type: 'GET',
            success: function(data) {
                const threadList = $('#thread-list');
                threadList.empty();
                
                if (data.content && data.content.length > 0) {
                    // Render posts (newest first, so they appear at the top)
                    data.content.forEach(function(thread) {
                        threadList.append(renderPost(thread));
                        // Load comments for each post after rendering
                        if (thread.id && typeof window.loadComments === 'function') {
                            setTimeout(function() {
                                window.loadComments(thread.id);
                            }, 50);
                        }
                    });
                } else {
                    const emptyMessage = window.messages ? window.messages.postEmpty : 'No posts yet';
                    threadList.append('<div class="text-center py-4 text-muted">' + emptyMessage + '</div>');
                }
                
                // Reset infinite scroll state
                if (typeof resetInfiniteScroll === 'function') {
                    resetInfiniteScroll(data);
                }
                
                // Scroll to top to show the new post
                $('html, body').animate({
                    scrollTop: 0
                }, 300);
            },
            error: function() {
                const errorMessage = window.messages ? window.messages.postErrorLoad : 'Unable to load post list';
                showToast('error', errorMessage);
            }
        });
    };
    
    // Function to render a post
    function renderPost(thread) {
        const user = thread.user || {};
        const topic = thread.topic || {};
        const avatar = window.AvatarUtils ? window.AvatarUtils.getAvatarUrl(user) : '/avatar/default-avatar.png';
        const username = user.username || 'Unknown';
        const createdAt = thread.createdAt 
            ? (window.TimeUtils ? window.TimeUtils.formatFullDateTime(thread.createdAt) : formatDateTime(thread.createdAt))
            : '';
        const canEdit = window.userAuth && window.userAuth.id === user.id;
        
        // Render ellipsis dropdown menu for thread actions
        let actionsDropdown = '';
        if (canEdit) {
            actionsDropdown = `
                <div class="dropdown">
                    <button class="btn btn-sm btn-link text-muted p-0" 
                            type="button" 
                            id="threadActions${thread.id}"
                            data-bs-toggle="dropdown" 
                            aria-expanded="false">
                        <i class="fas fa-ellipsis-h"></i>
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="threadActions${thread.id}">
                        <li>
                            <a class="dropdown-item edit-thread-btn" 
                               href="#" 
                               data-thread-id="${thread.id}">
                                <i class="fas fa-edit me-2"></i>
                                Edit
                            </a>
                        </li>
                        <li><hr class="dropdown-divider"></li>
                        <li>
                            <a class="dropdown-item text-danger delete-thread-btn" 
                               href="#" 
                               data-thread-id="${thread.id}">
                                <i class="fas fa-trash me-2"></i>
                                Delete
                            </a>
                        </li>
                    </ul>
                </div>
            `;
        }
        
        // Render comment input component
        let commentInput = '';
        if (window.userAuth) {
            const userAvatar = window.AvatarUtils ? window.AvatarUtils.getAvatarUrl(window.userAuth) : '/avatar/default-avatar.png';
            const placeholder = window.messages?.commentPlaceholder?.replace('{0}', window.userAuth.username) || `Comment as ${window.userAuth.username}...`;
            commentInput = `
                <div class="comment-input-component mt-3 pt-3 border-top" data-thread-id="${thread.id}">
                    <div class="d-flex align-items-start">
                        <div class="comment-avatar-wrapper me-2">
                            <img src="${userAvatar}" 
                                 alt="Avatar" 
                                 class="comment-avatar rounded-circle"
                                 onerror="this.onerror=null;this.src='/avatar/default-avatar.png'">
                        </div>
                        <div class="comment-input-wrapper flex-grow-1 position-relative">
                            <div class="comment-textarea-container">
                                <textarea class="comment-textarea form-control" 
                                          placeholder="${placeholder}"
                                          data-thread-id="${thread.id}"
                                          rows="1"></textarea>
                                <div class="comment-textarea-actions">
                                    <button type="button" class="comment-action-btn" title="${window.messages?.commentEmojiButton || 'Emoji'}">
                                        <i class="far fa-smile"></i>
                                    </button>
                                    <button type="button" class="comment-action-btn" title="${window.messages?.commentImageButton || 'Choose file'}">
                                        <i class="far fa-image"></i>
                                    </button>
                                    <input type="file" class="comment-file-input d-none" accept="image/*" data-thread-id="${thread.id}">
                                    <button type="button" class="comment-submit-btn" data-thread-id="${thread.id}" disabled>
                                        <i class="fas fa-paper-plane"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }
        
        return `
            <div class="post-card card mb-3 shadow-sm" data-thread-id="${thread.id}">
                <div class="card-body">
                    <div class="post-header d-flex align-items-center justify-content-between mb-3">
                        <div class="d-flex align-items-center">
                            <img src="${avatar}" 
                                 alt="Avatar" 
                                 class="post-avatar rounded-circle me-3"
                                 onerror="this.onerror=null;this.src='/avatar/default-avatar.png'">
                            <div>
                                <h6 class="mb-0 post-username">${window.HtmlUtils ? window.HtmlUtils.escapeHtml(username) : escapeHtml(username)}</h6>
                                <small class="text-muted post-time">${createdAt}</small>
                            </div>
                        </div>
                        ${actionsDropdown}
                    </div>
                    <h5 class="post-title mb-2">
                        <a href="/thread/${thread.id}" class="text-decoration-none text-dark thread-title-link hover-underline">
                            ${window.HtmlUtils ? window.HtmlUtils.escapeHtml(thread.title || '') : escapeHtml(thread.title || '')}
                        </a>
                    </h5>
                    <div class="post-content mb-2">${thread.content || ''}</div>
                    <div class="post-footer mt-3 pt-2 border-top">
                        <span class="badge bg-secondary">${window.HtmlUtils ? window.HtmlUtils.escapeHtml(topic.name || '') : escapeHtml(topic.name || '')}</span>
                    </div>
                    ${commentInput}
                </div>
            </div>
        `;
    }
    
    // Helper function to format datetime (fallback if TimeUtils not loaded)
    function formatDateTime(dateString) {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${day}/${month}/${year} ${hours}:${minutes}`;
    }
    
    // Helper function to escape HTML (fallback if HtmlUtils not loaded)
    function escapeHtml(text) {
        if (window.HtmlUtils) {
            return window.HtmlUtils.escapeHtml(text);
        }
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text ? text.replace(/[&<>"']/g, m => map[m]) : '';
    }
    
    // Make renderPost available globally for infinite scroll
    window.renderPost = renderPost;
    
    // Note: Edit and delete thread functionality moved to thread-actions.js
    
    // Reset form when modal is hidden
    $('#editPostModal').on('hidden.bs.modal', function() {
        $('#edit-post-form')[0].reset();
        clearQuillContent(editQuill);
    });
});


