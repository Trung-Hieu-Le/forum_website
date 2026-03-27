/**
 * Time Utilities
 * Reusable time formatting functions with i18n support
 */

const TimeUtils = {
    /**
     * Format timestamp to relative time (e.g., "2 hours ago")
     * @param {string|Date} timestamp - The timestamp to format
     * @param {object} messages - Optional i18n messages object
     * @returns {string} Formatted time string
     */
    formatRelativeTime(timestamp, messages = {}) {
        if (!timestamp) return messages.timeJustNow || 'Just now';
        
        const date = new Date(timestamp);
        const now = new Date();
        const diff = Math.floor((now - date) / 1000); // seconds

        if (diff < 60) {
            return messages.timeJustNow || 'Just now';
        }
        
        if (diff < 3600) {
            const minutes = Math.floor(diff / 60);
            const template = messages.timeMinutesAgo || '{0} minutes ago';
            return template.replace('{0}', minutes);
        }
        
        if (diff < 86400) {
            const hours = Math.floor(diff / 3600);
            const template = messages.timeHoursAgo || '{0} hours ago';
            return template.replace('{0}', hours);
        }
        
        if (diff < 604800) {
            const days = Math.floor(diff / 86400);
            const template = messages.timeDaysAgo || '{0} days ago';
            return template.replace('{0}', days);
        }
        
        // Fallback to locale date string
        return date.toLocaleDateString();
    },

    /**
     * Format timestamp to full date time
     * @param {string|Date} timestamp - The timestamp to format
     * @param {string} locale - Locale string (e.g., 'vi-VN', 'en-US', 'ja-JP')
     * @returns {string} Formatted date time string
     */
    formatFullDateTime(timestamp, locale = 'vi-VN') {
        if (!timestamp) return '';
        
        const date = new Date(timestamp);
        return date.toLocaleDateString(locale, {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    /**
     * Format timestamp to date only
     * @param {string|Date} timestamp - The timestamp to format
     * @param {string} locale - Locale string
     * @returns {string} Formatted date string
     */
    formatDate(timestamp, locale = 'vi-VN') {
        if (!timestamp) return '';
        
        const date = new Date(timestamp);
        return date.toLocaleDateString(locale, {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    },

    /**
     * Format timestamp to time only
     * @param {string|Date} timestamp - The timestamp to format
     * @param {string} locale - Locale string
     * @returns {string} Formatted time string
     */
    formatTime(timestamp, locale = 'vi-VN') {
        if (!timestamp) return '';
        
        const date = new Date(timestamp);
        return date.toLocaleTimeString(locale, {
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    /**
     * Get time difference in seconds
     * @param {string|Date} timestamp - The timestamp
     * @returns {number} Difference in seconds
     */
    getTimeDiff(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        return Math.floor((now - date) / 1000);
    },

    /**
     * Check if timestamp is today
     * @param {string|Date} timestamp - The timestamp
     * @returns {boolean} True if today
     */
    isToday(timestamp) {
        const date = new Date(timestamp);
        const today = new Date();
        return date.toDateString() === today.toDateString();
    },

    /**
     * Check if timestamp is yesterday
     * @param {string|Date} timestamp - The timestamp
     * @returns {boolean} True if yesterday
     */
    isYesterday(timestamp) {
        const date = new Date(timestamp);
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return date.toDateString() === yesterday.toDateString();
    }
};

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.TimeUtils = TimeUtils;
}

// Also support module export if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TimeUtils;
}

