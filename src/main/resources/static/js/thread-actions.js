/**
 * Thread Actions Handler
 * Handles edit and delete actions for threads
 */

$(document).ready(function() {
    // Handle edit thread button click
    $(document).on('click', '.edit-thread-btn', function(e) {
        e.preventDefault();
        const threadId = $(this).data('thread-id');
        
        // Load thread data and show modal
        loadThreadForEdit(threadId);
    });

    // Handle delete thread button click
    $(document).on('click', '.delete-thread-btn', function(e) {
        e.preventDefault();
        const threadId = $(this).data('thread-id');
        const messages = window.threadMessages || window.messages || {};
        
        // Confirm before delete - fetch i18n message via AJAX if not available
        const confirmMessage = messages.threadActionConfirmDelete || 'Are you sure you want to delete this post?';
        if (confirm(confirmMessage)) {
            deleteThread(threadId);
        }
    });

    // Load thread data for editing
    function loadThreadForEdit(threadId) {
        const messages = window.threadMessages || window.messages || {};
        
        $.ajax({
            url: `/api/threads/${threadId}`,
            type: 'GET',
            success: function(response) {
                if (response.status === 'ok' && response.data) {
                    const thread = response.data.thread || response.data;
                    
                    // Populate modal fields
                    $('#edit-thread-id').val(thread.id);
                    $('#edit-thread-title').val(thread.title);
                    $('#edit-thread-topic').val(thread.topicId || thread.topic?.id);
                    
                    // Ensure editor is initialized before setting content
                    function setEditorContent() {
                        if (window.editThreadEditor) {
                            // Convert HTML to Quill Delta format
                            const delta = window.editThreadEditor.clipboard.convert(thread.content);
                            window.editThreadEditor.setContents(delta);
                        } else {
                            // Retry after a short delay if editor not ready
                            setTimeout(setEditorContent, 100);
                        }
                    }
                    
                    // Show modal first
                    const modal = new bootstrap.Modal(document.getElementById('editThreadModal'));
                    modal.show();
                    
                    // Set editor content after modal is shown
                    setEditorContent();
                } else {
                    if (typeof showToast === 'function') {
                        const errorMsg = messages.threadActionLoadError || response.message || 'Unable to load post data';
                        showToast('error', errorMsg);
                    }
                }
            },
            error: function(xhr) {
                const errorMsg = messages.threadActionLoadError || xhr.responseJSON?.message || 'Unable to load post data';
                if (typeof showToast === 'function') {
                    showToast('error', errorMsg);
                }
            }
        });
    }

    // Delete thread
    function deleteThread(threadId) {
        const messages = window.threadMessages || window.messages || {};
        
        $.ajax({
            url: `/api/threads/${threadId}`,
            type: 'DELETE',
            success: function(response) {
                if (response.status === 'ok') {
                    // Remove thread card from DOM
                    $(`.post-card[data-thread-id="${threadId}"]`).fadeOut(300, function() {
                        $(this).remove();
                    });
                    
                    if (typeof showToast === 'function') {
                        const successMsg = messages.threadActionDeleteSuccess || response.message || 'Post deleted successfully';
                        showToast('success', successMsg);
                    }
                    
                    // If on thread detail page, redirect to home
                    if (window.location.pathname.includes('/thread/')) {
                        setTimeout(() => {
                            window.location.href = '/';
                        }, 1000);
                    }
                } else {
                    if (typeof showToast === 'function') {
                        const errorMsg = messages.threadActionDeleteError || response.message || 'Unable to delete post';
                        showToast('error', errorMsg);
                    }
                }
            },
            error: function(xhr) {
                const errorMsg = messages.threadActionDeleteError || xhr.responseJSON?.message || 'Unable to delete post';
                if (typeof showToast === 'function') {
                    showToast('error', errorMsg);
                }
            }
        });
    }

    // Initialize edit thread editor (Quill) when modal is shown
    $('#editThreadModal').on('shown.bs.modal', function () {
        if (!window.editThreadEditor && document.getElementById('edit-thread-editor')) {
            window.editThreadEditor = new Quill('#edit-thread-editor', {
                theme: 'snow',
                placeholder: window.messages?.postEditorPlaceholder || 'Write something...',
                modules: {
                    toolbar: [
                        [{ 'header': [1, 2, 3, false] }],
                        ['bold', 'italic', 'underline', 'strike'],
                        ['blockquote', 'code-block'],
                        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                        [{ 'color': [] }, { 'background': [] }],
                        ['link', 'image'],
                        ['clean']
                    ]
                }
            });
            
            // If thread content is already loaded, set it now
            const threadId = $('#edit-thread-id').val();
            if (threadId) {
                // Content will be set by loadThreadForEdit after editor is ready
                // This ensures editor exists when content is set
            }
        }
    });
    
    // Clear editor content when modal is hidden
    $('#editThreadModal').on('hidden.bs.modal', function () {
        if (window.editThreadEditor) {
            window.editThreadEditor.setContents([]);
        }
        // Clear form
        $('#edit-thread-form')[0].reset();
        $('#edit-thread-id').val('');
    });

    // Handle update thread button click
    $(document).on('click', '#update-thread-btn', function() {
        const threadId = $('#edit-thread-id').val();
        const title = $('#edit-thread-title').val().trim();
        const topicId = $('#edit-thread-topic').val();
        const content = window.editThreadEditor ? window.editThreadEditor.root.innerHTML : '';
        const messages = window.messages || {};

        // Validation
        if (!title) {
            if (typeof showToast === 'function') {
                showToast('warning', messages.postValidationTitleRequired || 'Please enter post title');
            }
            return;
        }

        if (!topicId) {
            if (typeof showToast === 'function') {
                showToast('warning', messages.postValidationTopicRequired || 'Please select a topic');
            }
            return;
        }

        // Disable button and show loading
        const $btn = $(this);
        $btn.prop('disabled', true);
        const originalHtml = $btn.html();
        $btn.html('<span class="spinner-border spinner-border-sm me-2"></span>' + 
                  (messages.postUpdateSubmitLoading || 'Updating...'));

        // Update thread via API
        $.ajax({
            url: `/api/threads/${threadId}`,
            type: 'PUT',
            contentType: 'application/json',
            data: JSON.stringify({
                title: title,
                content: content,
                topicId: parseInt(topicId)
            }),
            success: function(response) {
                if (response.status === 'ok') {
                    // Close modal
                    const modal = bootstrap.Modal.getInstance(document.getElementById('editThreadModal'));
                    modal.hide();
                    
                    // Show success message
                    if (typeof showToast === 'function') {
                        showToast('success', response.message || messages.postUpdateSuccess || 'Post updated!');
                    }
                    
                    // Reload page after short delay
                    setTimeout(() => {
                        window.location.reload();
                    }, 1000);
                } else {
                    if (typeof showToast === 'function') {
                        showToast('error', response.message || messages.postUpdateError || 'Error updating post');
                    }
                }
            },
            error: function(xhr) {
                const message = xhr.responseJSON?.message || messages.postUpdateError || 'Error updating post';
                if (typeof showToast === 'function') {
                    showToast('error', message);
                }
            },
            complete: function() {
                $btn.prop('disabled', false);
                $btn.html(originalHtml);
            }
        });
    });
});

