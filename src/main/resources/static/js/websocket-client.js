/**
 * WebSocket Client for Real-time Notifications
 * Uses SockJS and STOMP protocol
 */

class WebSocketClient {
    constructor() {
        this.stompClient = null;
        this.connected = false;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 3000;
        this.subscriptions = [];
    }

    /**
     * Connect to WebSocket server
     */
    connect() {
        console.log('[WebSocket] Connecting...');
        
        // Create SockJS connection
        const socket = new SockJS('/ws');
        
        // Create STOMP client
        this.stompClient = Stomp.over(socket);
        
        // Disable debug logging in production
        this.stompClient.debug = (msg) => {
            if (window.location.hostname === 'localhost') {
                console.log('[STOMP]', msg);
            }
        };

        // Connect to server
        this.stompClient.connect(
            {},
            (frame) => this.onConnected(frame),
            (error) => this.onError(error)
        );
    }

    /**
     * Called when successfully connected
     */
    onConnected(frame) {
        console.log('[WebSocket] Connected:', frame);
        this.connected = true;
        this.reconnectAttempts = 0;

        // Subscribe to public notifications
        this.subscribe('/topic/notifications', (notification) => {
            this.handleNotification(notification);
        });

        // Subscribe to user-specific notifications (if authenticated)
        const username = this.getCurrentUsername();
        if (username) {
            this.subscribe(`/user/${username}/queue/notifications`, (notification) => {
                this.handleNotification(notification);
            });
        }

        // Trigger custom event
        document.dispatchEvent(new CustomEvent('websocket:connected'));
    }

    /**
     * Called when connection error occurs
     */
    onError(error) {
        console.error('[WebSocket] Connection error:', error);
        this.connected = false;

        // Trigger custom event
        document.dispatchEvent(new CustomEvent('websocket:error', { detail: error }));

        // Attempt to reconnect
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`[WebSocket] Reconnecting... (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
            
            setTimeout(() => {
                this.connect();
            }, this.reconnectDelay);
        } else {
            console.error('[WebSocket] Max reconnect attempts reached. Please refresh the page.');
        }
    }

    /**
     * Subscribe to a topic
     */
    subscribe(destination, callback) {
        if (!this.stompClient || !this.connected) {
            console.warn('[WebSocket] Cannot subscribe: not connected');
            return null;
        }

        console.log('[WebSocket] Subscribing to:', destination);
        
        const subscription = this.stompClient.subscribe(destination, (message) => {
            try {
                const notification = JSON.parse(message.body);
                callback(notification);
            } catch (error) {
                console.error('[WebSocket] Error parsing notification:', error);
            }
        });

        this.subscriptions.push(subscription);
        return subscription;
    }

    /**
     * Handle incoming notification
     */
    handleNotification(notification) {
        console.log('[WebSocket] Received notification:', notification);

        // Show toast notification
        this.showToast(notification);

        // Update notification badge
        this.updateNotificationBadge();

        // Trigger custom event for other components
        document.dispatchEvent(new CustomEvent('notification:received', {
            detail: notification
        }));
    }

    /**
     * Show toast notification
     */
    showToast(notification) {
        // Create toast element
        const toastHTML = `
            <div class="toast notification-toast" role="alert" aria-live="assertive" aria-atomic="true" data-bs-delay="5000">
                <div class="toast-header bg-${this.getToastColor(notification.type)}">
                    <i class="bi bi-${this.getToastIcon(notification.type)} me-2"></i>
                    <strong class="me-auto">${notification.title || 'Thông báo'}</strong>
                    <small class="text-muted">Vừa xong</small>
                    <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
                <div class="toast-body">
                    ${notification.message}
                    ${notification.url ? `<br><a href="${notification.url}" class="text-primary">Xem chi tiết →</a>` : ''}
                </div>
            </div>
        `;

        // Add to toast container
        let container = document.querySelector('.toast-container.notification-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'toast-container notification-container position-fixed top-0 end-0 p-3';
            container.style.zIndex = '9999';
            document.body.appendChild(container);
        }

        // Insert toast
        container.insertAdjacentHTML('beforeend', toastHTML);
        
        // Show toast
        const toastElement = container.lastElementChild;
        const toast = new bootstrap.Toast(toastElement);
        toast.show();

        // Remove from DOM after hidden
        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });

        // Play notification sound (optional)
        this.playNotificationSound();
    }

    /**
     * Get toast color based on notification type
     */
    getToastColor(type) {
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
     * Get toast icon based on notification type
     */
    getToastIcon(type) {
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
     * Update notification badge count
     */
    updateNotificationBadge() {
        const badge = document.querySelector('.notification-badge');
        if (badge) {
            let count = parseInt(badge.textContent) || 0;
            count++;
            badge.textContent = count;
            badge.style.display = 'inline-block';
        }
    }

    /**
     * Play notification sound
     */
    playNotificationSound() {
        // Only play if user has interacted with page (browser policy)
        if (document.visibilityState === 'visible') {
            // You can add a notification sound here
            // const audio = new Audio('/sounds/notification.mp3');
            // audio.play().catch(e => console.log('Could not play sound:', e));
        }
    }

    /**
     * Get current username from cookie or session
     */
    getCurrentUsername() {
        // Try to get from cookie
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
            const [name, value] = cookie.trim().split('=');
            if (name === 'username') {
                return decodeURIComponent(value);
            }
        }
        return null;
    }

    /**
     * Send message to server
     */
    sendMessage(destination, message) {
        if (!this.stompClient || !this.connected) {
            console.warn('[WebSocket] Cannot send message: not connected');
            return false;
        }

        this.stompClient.send(destination, {}, JSON.stringify(message));
        return true;
    }

    /**
     * Disconnect from WebSocket
     */
    disconnect() {
        if (this.stompClient && this.connected) {
            // Unsubscribe from all subscriptions
            this.subscriptions.forEach(sub => {
                if (sub && sub.unsubscribe) {
                    sub.unsubscribe();
                }
            });
            this.subscriptions = [];

            // Disconnect
            this.stompClient.disconnect(() => {
                console.log('[WebSocket] Disconnected');
                this.connected = false;
            });
        }
    }

    /**
     * Check if connected
     */
    isConnected() {
        return this.connected;
    }
}

// Create global WebSocket client instance
const wsClient = new WebSocketClient();

// Auto-connect when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        wsClient.connect();
    });
} else {
    wsClient.connect();
}

// Disconnect when page unloads
window.addEventListener('beforeunload', () => {
    wsClient.disconnect();
});

// Export for use in other scripts
window.wsClient = wsClient;


