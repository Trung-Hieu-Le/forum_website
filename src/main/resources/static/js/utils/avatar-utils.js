/**
 * Avatar Utilities
 * Common avatar handling functions
 */

const AvatarUtils = {
    /**
     * Default avatar filename
     */
    DEFAULT_AVATAR: 'default-avatar.png',

    /**
     * Avatar base path
     */
    AVATAR_BASE_PATH: '/avatar/',

    /**
     * Get full avatar URL from user object or filename
     * @param {Object|string} userOrAvatar - User object with avatar property or avatar filename
     * @returns {string} Full avatar URL
     */
    getAvatarUrl(userOrAvatar) {
        if (!userOrAvatar) {
            return this.AVATAR_BASE_PATH + this.DEFAULT_AVATAR;
        }

        // If it's a string, treat it as filename
        if (typeof userOrAvatar === 'string') {
            return this.AVATAR_BASE_PATH + (userOrAvatar || this.DEFAULT_AVATAR);
        }

        // If it's an object, get avatar property
        const avatar = userOrAvatar.avatar;
        return this.AVATAR_BASE_PATH + (avatar || this.DEFAULT_AVATAR);
    },

    /**
     * Get avatar error handler for img onerror attribute
     * @returns {string} JavaScript code for onerror
     */
    getErrorHandler() {
        return `this.onerror=null;this.src='${this.AVATAR_BASE_PATH}${this.DEFAULT_AVATAR}'`;
    },

    /**
     * Create avatar img element
     * @param {Object|string} userOrAvatar - User object or avatar filename
     * @param {Object} options - Options (class, size, alt)
     * @returns {string} HTML img tag
     */
    createAvatarImg(userOrAvatar, options = {}) {
        const {
            cssClass = 'rounded-circle',
            size = null,
            alt = 'Avatar'
        } = options;

        const url = this.getAvatarUrl(userOrAvatar);
        const sizeAttr = size ? `width="${size}" height="${size}"` : '';
        
        return `<img src="${url}" 
                     alt="${alt}" 
                     class="${cssClass}"
                     ${sizeAttr}
                     onerror="${this.getErrorHandler()}">`;
    },

    /**
     * Handle avatar error - use as event handler
     * @param {Event} event - Error event
     */
    handleAvatarError(event) {
        const img = event.target;
        if (img && img.src !== this.AVATAR_BASE_PATH + this.DEFAULT_AVATAR) {
            img.onerror = null; // Prevent infinite loop
            img.src = this.AVATAR_BASE_PATH + this.DEFAULT_AVATAR;
        }
    }
};

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.AvatarUtils = AvatarUtils;
}

// Support module export if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AvatarUtils;
}

