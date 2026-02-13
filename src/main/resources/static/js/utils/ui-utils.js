/**
 * UI Utilities
 * Common UI component rendering functions
 */

const UiUtils = {
    /**
     * Render loading spinner
     * @param {string} message - Loading message (optional)
     * @param {string} size - Spinner size: 'sm' or default
     * @returns {string} HTML string for loading spinner
     */
    renderLoadingSpinner(message = '', size = '') {
        const sizeClass = size === 'sm' ? 'spinner-border-sm' : '';
        const messageHtml = message ? `<p class="mt-2 text-muted">${message}</p>` : '';
        
        return `
            <div class="text-center py-4">
                <div class="spinner-border text-primary ${sizeClass}" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                ${messageHtml}
            </div>
        `;
    },

    /**
     * Render inline loading spinner (for buttons)
     * @param {string} text - Button text
     * @returns {string} HTML string for inline spinner
     */
    renderInlineSpinner(text = '') {
        return `<span class="spinner-border spinner-border-sm me-2"></span>${text}`;
    },

    /**
     * Render empty state message
     * @param {string} icon - FontAwesome icon class
     * @param {string} message - Empty state message
     * @returns {string} HTML string for empty state
     */
    renderEmptyState(icon, message) {
        return `
            <div class="text-center text-muted py-4">
                <i class="${icon} fa-3x mb-3"></i>
                <p>${message}</p>
            </div>
        `;
    },

    /**
     * Render alert message
     * @param {string} type - Alert type: success, danger, warning, info
     * @param {string} message - Alert message
     * @param {boolean} dismissible - Whether alert is dismissible
     * @returns {string} HTML string for alert
     */
    renderAlert(type, message, dismissible = false) {
        const dismissBtn = dismissible 
            ? '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>' 
            : '';
        
        return `
            <div class="alert alert-${type} ${dismissible ? 'alert-dismissible fade show' : ''}" role="alert">
                ${message}
                ${dismissBtn}
            </div>
        `;
    },

    /**
     * Render badge
     * @param {string} text - Badge text
     * @param {string} color - Badge color: primary, secondary, success, danger, etc.
     * @returns {string} HTML string for badge
     */
    renderBadge(text, color = 'secondary') {
        return `<span class="badge bg-${color}">${text}</span>`;
    },

    /**
     * Show element with fade in
     * @param {jQuery|HTMLElement} element - Element to show
     * @param {number} duration - Animation duration in ms
     */
    fadeIn(element, duration = 300) {
        const $el = $(element);
        $el.fadeIn(duration);
    },

    /**
     * Hide element with fade out
     * @param {jQuery|HTMLElement} element - Element to hide
     * @param {number} duration - Animation duration in ms
     */
    fadeOut(element, duration = 300) {
        const $el = $(element);
        $el.fadeOut(duration);
    },

    /**
     * Scroll to element smoothly
     * @param {jQuery|HTMLElement|string} element - Element or selector
     * @param {number} offset - Offset from top in pixels
     * @param {number} duration - Animation duration in ms
     */
    scrollTo(element, offset = 0, duration = 300) {
        const $el = $(element);
        if ($el.length > 0) {
            $('html, body').animate({
                scrollTop: $el.offset().top - offset
            }, duration);
        }
    },

    /**
     * Highlight element temporarily
     * @param {jQuery|HTMLElement|string} element - Element or selector
     * @param {number} duration - Highlight duration in ms
     * @param {string} className - CSS class for highlight effect
     */
    highlightElement(element, duration = 2000, className = 'highlight-comment') {
        const $el = $(element);
        if ($el.length > 0) {
            $el.addClass(className);
            setTimeout(() => {
                $el.removeClass(className);
            }, duration);
        }
    }
};

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.UiUtils = UiUtils;
}

// Support module export if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UiUtils;
}

