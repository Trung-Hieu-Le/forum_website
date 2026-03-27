/**
 * HTML Utilities
 * Common HTML manipulation and sanitization functions
 */

const HtmlUtils = {
    /**
     * Escape HTML special characters to prevent XSS attacks
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        if (!text) return '';
        
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        
        return text.replace(/[&<>"']/g, m => map[m]);
    },

    /**
     * Strip HTML tags from text
     * @param {string} html - HTML string
     * @returns {string} Plain text
     */
    stripHtml(html) {
        if (!html) return '';
        const tmp = document.createElement('DIV');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    },

    /**
     * Truncate HTML content to specified length
     * @param {string} html - HTML content
     * @param {number} maxLength - Maximum length
     * @param {string} suffix - Suffix to append (default: '...')
     * @returns {string} Truncated content
     */
    truncateHtml(html, maxLength, suffix = '...') {
        if (!html) return '';
        
        const text = this.stripHtml(html);
        if (text.length <= maxLength) {
            return html;
        }
        
        return this.escapeHtml(text.substring(0, maxLength)) + suffix;
    },

    /**
     * Create HTML element from string
     * @param {string} html - HTML string
     * @returns {Element} DOM element
     */
    createElementFromHtml(html) {
        const template = document.createElement('template');
        template.innerHTML = html.trim();
        return template.content.firstChild;
    }
};

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.HtmlUtils = HtmlUtils;
}

// Support module export if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HtmlUtils;
}

