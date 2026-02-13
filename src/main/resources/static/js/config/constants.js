/**
 * Application Constants
 * Centralized configuration values and magic numbers
 */

const AppConstants = {
    /**
     * Comment Configuration
     */
    COMMENT: {
        // Maximum length before truncation
        TRUNCATE_LENGTH: 250,
        
        // Auto-resize textarea max height (pixels)
        TEXTAREA_MAX_HEIGHT: 200,
        
        // Default rows for textarea
        TEXTAREA_DEFAULT_ROWS: 1
    },

    /**
     * Avatar Configuration
     */
    AVATAR: {
        // Default avatar filename
        DEFAULT_FILENAME: 'default-avatar.png',
        
        // Avatar base path
        BASE_PATH: '/avatar/',
        
        // Avatar sizes (pixels)
        SIZES: {
            SMALL: 24,
            MEDIUM: 40,
            LARGE: 50,
            POST: 48
        }
    },

    /**
     * Animation Configuration
     */
    ANIMATION: {
        // Fade duration (milliseconds)
        FADE_DURATION: 300,
        
        // Highlight duration (milliseconds)
        HIGHLIGHT_DURATION: 2000,
        
        // Scroll animation duration (milliseconds)
        SCROLL_DURATION: 300,
        
        // Delay before scroll to comment (milliseconds)
        SCROLL_TO_COMMENT_DELAY: 300
    },

    /**
     * Loading Configuration
     */
    LOADING: {
        // Loading indicator delay before showing (milliseconds)
        SHOW_DELAY: 100,
        
        // Spinner sizes
        SIZES: {
            SMALL: 'sm',
            MEDIUM: '',
            LARGE: 'lg'
        }
    },

    /**
     * Pagination Configuration
     */
    PAGINATION: {
        // Default page size
        DEFAULT_PAGE_SIZE: 10,
        
        // Infinite scroll threshold (pixels from bottom)
        SCROLL_THRESHOLD: 200
    },

    /**
     * Toast Configuration
     */
    TOAST: {
        // Auto hide duration (milliseconds)
        AUTO_HIDE_DURATION: 5000,
        
        // Toast types
        TYPES: {
            SUCCESS: 'success',
            ERROR: 'error',
            WARNING: 'warning',
            INFO: 'info'
        }
    },

    /**
     * Editor Configuration
     */
    EDITOR: {
        // Quill editor min height (pixels)
        MIN_HEIGHT: 150,
        
        // Edit mode min height (pixels)
        EDIT_MIN_HEIGHT: 200
    },

    /**
     * Time Formatting
     */
    TIME: {
        // Thresholds in seconds
        JUST_NOW_THRESHOLD: 60,           // < 1 minute
        MINUTES_AGO_THRESHOLD: 3600,      // < 1 hour
        HOURS_AGO_THRESHOLD: 86400,       // < 1 day
        DAYS_AGO_THRESHOLD: 604800        // < 1 week
    },

    /**
     * File Upload Configuration
     */
    FILE_UPLOAD: {
        // Max file size (bytes) - 5MB
        MAX_SIZE: 5 * 1024 * 1024,
        
        // Allowed image types
        ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
    },

    /**
     * UI Configuration
     */
    UI: {
        // Modal z-index
        MODAL_Z_INDEX: 1050,
        
        // Overlay z-index
        OVERLAY_Z_INDEX: 9999,
        
        // Dropdown menu classes
        DROPDOWN_CLASSES: {
            MENU: 'dropdown-menu',
            MENU_END: 'dropdown-menu-end',
            ITEM: 'dropdown-item'
        }
    },

    /**
     * CSS Classes
     */
    CSS_CLASSES: {
        // Loading states
        LOADING: 'loading',
        SHOW: 'show',
        HIDE: 'hide',
        
        // Comment states
        COMMENT_EXPANDED: 'comment-expanded',
        COMMENT_TRUNCATED: 'comment-truncated',
        
        // Highlight
        HIGHLIGHT: 'highlight-comment',
        
        // Avatar
        AVATAR_ROUNDED: 'rounded-circle',
        
        // Badges
        BADGE: 'badge',
        BADGE_PRIMARY: 'bg-primary',
        BADGE_SECONDARY: 'bg-secondary',
        BADGE_SUCCESS: 'bg-success',
        BADGE_DANGER: 'bg-danger'
    },

    /**
     * API Endpoints
     */
    API: {
        THREADS: '/api/threads',
        COMMENTS: '/api/comments',
        TOPICS: '/api/topics',
        NOTIFICATIONS: '/api/notifications'
    }
};

// Freeze object to prevent modifications
Object.freeze(AppConstants);

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.AppConstants = AppConstants;
}

// Support module export if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AppConstants;
}

