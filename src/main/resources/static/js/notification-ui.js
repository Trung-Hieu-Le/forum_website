/**
 * Notification UI Helper
 * Manages notification bell, badge, and dropdown
 */

class NotificationUI {
    constructor() {
        this.notifications = [];
        this.maxNotifications = 10;
        this.initialized = false;
    }

    /**
     * Initialize notification UI
     */
    init() {
        if (this.initialized) return;
        
        // Add notification bell to header if not exists
        this.addNotificationBell();
        
        // Load notifications and unread count from database
        this.loadNotificationsFromDB();
        this.loadUnreadCount();
        
        // Listen for WebSocket notifications
        document.addEventListener('notification:received', (event) => {
            this.addNotification(event.detail);
            this.loadNotificationsFromDB(); // Reload from DB
            this.loadUnreadCount(); // Update badge count
        });

        // Listen for WebSocket connection status
        document.addEventListener('websocket:connected', () => {
            this.updateConnectionStatus('connected');
        });

        document.addEventListener('websocket:error', () => {
            this.updateConnectionStatus('disconnected');
        });

        this.initialized = true;
        console.log('[NotificationUI] Initialized');
    }

    /**
     * Add notification bell to header
     */
    addNotificationBell() {
        const userMenu = document.querySelector('.nav-item.dropdown');
        if (!userMenu) return; // User not logged in

        // Check if bell already exists
        if (document.querySelector('.notification-bell-container')) return;

        const messages = window.notificationMessages || {};
        const bellHTML = `
            <li class="nav-item dropdown notification-bell-container me-2">
                <a class="nav-link position-relative notification-bell" href="#" 
                   id="notificationDropdown" role="button" 
                   data-bs-toggle="dropdown" aria-expanded="false">
                    <i class="bi bi-bell fs-5"></i>
                    <span class="notification-badge">0</span>
                </a>
                <div class="dropdown-menu dropdown-menu-end notification-dropdown" 
                     aria-labelledby="notificationDropdown" style="min-width: 350px; max-height: 500px; overflow-y: auto;">
                    <div class="dropdown-header d-flex justify-content-between align-items-center">
                        <span class="fw-bold">${messages.title || 'Notifications'}</span>
                        <button class="btn btn-sm btn-link text-decoration-none p-0" 
                                onclick="notificationUI.clearAll()">
                            ${messages.clearAll || 'Clear All'}
                        </button>
                    </div>
                    <div class="notification-list">
                        <div class="text-center text-muted py-4">
                            <i class="bi bi-bell-slash fs-1"></i>
                            <p class="mt-2">${messages.empty || 'No notifications yet'}</p>
                        </div>
                    </div>
                </div>
            </li>
        `;

        userMenu.insertAdjacentHTML('beforebegin', bellHTML);
    }

    /**
     * Add notification to list
     */
    addNotification(notification) {
        // Add to array
        this.notifications.unshift(notification);
        
        // Keep only latest notifications
        if (this.notifications.length > this.maxNotifications) {
            this.notifications = this.notifications.slice(0, this.maxNotifications);
        }

        // Update UI
        this.updateNotificationList();
        this.updateBadge();
        this.ringBell();
    }

    /**
     * Update notification list in dropdown
     */
    updateNotificationList() {
        const listContainer = document.querySelector('.notification-list');
        if (!listContainer) return;

        const messages = window.notificationMessages || {};
        if (this.notifications.length === 0) {
            listContainer.innerHTML = `
                <div class="text-center text-muted py-4">
                    <i class="bi bi-bell-slash fs-1"></i>
                    <p class="mt-2">${messages.empty || 'No notifications yet'}</p>
                </div>
            `;
            return;
        }

        const notificationsHTML = this.notifications.map((notif, index) => `
            <div class="dropdown-item notification-item ${!notif.isRead ? 'unread-notification' : ''}" 
                 onclick="notificationUI.handleNotificationClick('${notif.url || '#'}', ${notif.id})">
                <div class="d-flex">
                    <div class="me-2">
                        <i class="bi bi-${this.getNotificationIcon(notif.type)} text-${this.getNotificationColor(notif.type)} fs-5"></i>
                    </div>
                    <div class="flex-grow-1">
                        <div class="fw-bold small">${notif.title || (messages.defaultTitle || 'Notification')}</div>
                        <div class="small text-muted">${notif.message}</div>
                        <div class="small text-muted">
                            <i class="bi bi-clock"></i> ${this.formatTime(notif.createdAt || notif.timestamp)}
                        </div>
                    </div>
                    ${!notif.isRead ? '<div class="unread-dot"></div>' : ''}
                </div>
            </div>
            <div class="dropdown-divider m-0"></div>
        `).join('');

        listContainer.innerHTML = notificationsHTML;
    }

    /**
     * Update notification badge count (only unread)
     */
    updateBadge() {
        const badge = document.querySelector('.notification-badge');
        if (badge) {
            const unreadCount = this.notifications.filter(n => !n.isRead).length;
            badge.textContent = unreadCount;
            badge.style.display = unreadCount > 0 ? 'inline-block' : 'none';
        }
    }
    
    /**
     * Load unread count from server
     */
    loadUnreadCount() {
        fetch('/api/notifications/unread-count')
            .then(response => response.json())
            .then(data => {
                if (data.status === 'ok' && data.data && typeof data.data.count !== 'undefined') {
                    const badge = document.querySelector('.notification-badge');
                    if (badge) {
                        const count = data.data.count;
                        badge.textContent = count;
                        badge.style.display = count > 0 ? 'inline-block' : 'none';
                    }
                }
            })
            .catch(error => {
                console.error('[NotificationUI] Error loading unread count:', error);
            });
    }

    /**
     * Ring the notification bell
     */
    ringBell() {
        const bell = document.querySelector('.notification-bell');
        if (bell) {
            bell.classList.add('ringing');
            setTimeout(() => {
                bell.classList.remove('ringing');
            }, 500);
        }
    }

    /**
     * Handle notification click
     */
    handleNotificationClick(url, notificationId) {
        // Mark as read
        if (notificationId) {
            fetch(`/api/notifications/${notificationId}/read`, {
                method: 'PUT'
            }).then(() => {
                // Update badge count after marking as read
                this.loadUnreadCount();
            }).catch(error => {
                console.error('[NotificationUI] Error marking as read:', error);
            });
        }

        // Navigate to URL
        if (url && url !== '#') {
            window.location.href = url;
        }
    }

    /**
     * Load notifications from database
     */
    loadNotificationsFromDB() {
        fetch('/api/notifications')
            .then(response => response.json())
            .then(data => {
                if (data.status === 'ok' && data.data && data.data.notifications) {
                    this.notifications = data.data.notifications;
                    this.updateNotificationList();
                    this.updateBadge();
                }
            })
            .catch(error => {
                console.error('[NotificationUI] Error loading notifications:', error);
            });
    }

    /**
     * Clear all notifications
     */
    clearAll() {
        const messages = window.notificationMessages || {};
        const confirmMessage = messages.confirmClear || 'Are you sure you want to delete all notifications?';
        
        if (!confirm(confirmMessage)) {
            return;
        }

        fetch('/api/notifications/clear-all', {
            method: 'DELETE'
        })
            .then(response => response.json())
            .then(data => {
                if (data.status === 'ok') {
                    this.notifications = [];
                    this.updateNotificationList();
                    this.updateBadge();
                    if (window.showToast) {
                        const successMessage = data.message || messages.cleared || 'All notifications deleted';
                        showToast(successMessage, 'success');
                    }
                }
            })
            .catch(error => {
                console.error('[NotificationUI] Error clearing notifications:', error);
                if (window.showToast) {
                    const errorMessage = messages.clearError || 'Unable to delete notifications';
                    showToast(errorMessage, 'error');
                }
            });
    }

    /**
     * Get notification icon
     */
    getNotificationIcon(type) {
        switch (type) {
            case 'NEW_THREAD':
                return 'file-earmark-plus';
            case 'NEW_COMMENT':
                return 'chat-left-text';
            case 'THREAD_UPDATED':
                return 'pencil-square';
            default:
                return 'bell';
        }
    }

    /**
     * Get notification color
     */
    getNotificationColor(type) {
        switch (type) {
            case 'NEW_THREAD':
                return 'primary';
            case 'NEW_COMMENT':
                return 'info';
            case 'THREAD_UPDATED':
                return 'warning';
            default:
                return 'secondary';
        }
    }

    /**
     * Format timestamp using TimeUtils
     */
    formatTime(timestamp) {
        const messages = window.notificationMessages || {};
        // Use TimeUtils if available, otherwise fallback
        if (window.TimeUtils) {
            return window.TimeUtils.formatRelativeTime(timestamp, messages);
        }
        // Fallback implementation
        if (!timestamp) return messages.timeJustNow || 'Just now';
        const date = new Date(timestamp);
        return date.toLocaleDateString();
    }

    /**
     * Update connection status indicator
     */
    updateConnectionStatus(status) {
        let statusIndicator = document.querySelector('.ws-status');
        
        if (!statusIndicator) {
            statusIndicator = document.createElement('div');
            statusIndicator.className = 'ws-status';
            document.body.appendChild(statusIndicator);
        }

        statusIndicator.className = `ws-status ${status}`;
        
        const messages = window.notificationMessages || {};
        switch (status) {
            case 'connected':
                statusIndicator.innerHTML = `<i class="bi bi-check-circle"></i> ${messages.connected || 'Connected'}`;
                statusIndicator.style.display = 'block';
                setTimeout(() => {
                    statusIndicator.style.display = 'none';
                }, 3000);
                break;
            case 'disconnected':
                statusIndicator.innerHTML = `<i class="bi bi-x-circle"></i> ${messages.disconnected || 'Disconnected'}`;
                statusIndicator.style.display = 'block';
                break;
            case 'connecting':
                statusIndicator.innerHTML = `<i class="bi bi-arrow-clockwise"></i> ${messages.connecting || 'Connecting...'}`;
                statusIndicator.style.display = 'block';
                break;
        }
    }
}

// Create global instance
const notificationUI = new NotificationUI();

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        notificationUI.init();
    });
} else {
    notificationUI.init();
}

// Export for use in other scripts
window.notificationUI = notificationUI;


