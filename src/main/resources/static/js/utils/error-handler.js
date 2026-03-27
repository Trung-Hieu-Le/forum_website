/**
 * Error Handler Utility
 * Centralized error handling for AJAX requests and general errors
 */

const ErrorHandler = {
    /**
     * Handle AJAX error response
     * @param {jqXHR} xhr - jQuery XHR object
     * @param {Object} options - Options object
     * @returns {string} Error message
     */
    handleAjaxError(xhr, options = {}) {
        const {
            defaultMessage = 'An error occurred',
            showToast = true,
            messages = {}
        } = options;

        let errorMessage = defaultMessage;

        // Try to get error message from response
        if (xhr.responseJSON) {
            if (xhr.responseJSON.message) {
                errorMessage = xhr.responseJSON.message;
            } else if (xhr.responseJSON.error) {
                errorMessage = xhr.responseJSON.error;
            }
        } else if (xhr.responseText) {
            try {
                const response = JSON.parse(xhr.responseText);
                if (response.message) {
                    errorMessage = response.message;
                }
            } catch (e) {
                // Not JSON, use status text
                errorMessage = xhr.statusText || defaultMessage;
            }
        }

        // Handle specific HTTP status codes
        switch (xhr.status) {
            case 400:
                errorMessage = messages.badRequest || errorMessage || 'Bad request';
                break;
            case 401:
                errorMessage = messages.unauthorized || 'You need to log in';
                break;
            case 403:
                errorMessage = messages.forbidden || 'Access denied';
                break;
            case 404:
                errorMessage = messages.notFound || 'Resource not found';
                break;
            case 409:
                errorMessage = messages.conflict || errorMessage || 'Conflict occurred';
                break;
            case 422:
                errorMessage = messages.validationFailed || errorMessage || 'Validation failed';
                break;
            case 500:
                errorMessage = messages.serverError || 'Server error occurred';
                break;
            case 503:
                errorMessage = messages.serviceUnavailable || 'Service temporarily unavailable';
                break;
            case 0:
                errorMessage = messages.networkError || 'Network error - please check your connection';
                break;
        }

        // Show toast if enabled and function available
        if (showToast && typeof window.showToast === 'function') {
            window.showToast('error', errorMessage);
        }

        // Log error to console in development
        if (this.isDevelopment()) {
            console.error('AJAX Error:', {
                status: xhr.status,
                statusText: xhr.statusText,
                message: errorMessage,
                response: xhr.responseJSON || xhr.responseText
            });
        }

        return errorMessage;
    },

    /**
     * Handle validation errors
     * @param {Object} fieldErrors - Field errors object
     * @param {Object} options - Options object
     * @returns {string} Combined error message
     */
    handleValidationErrors(fieldErrors, options = {}) {
        const {
            showToast = true,
            combineMessages = true,
            messages = {}
        } = options;

        if (!fieldErrors || typeof fieldErrors !== 'object') {
            return '';
        }

        const errors = Object.entries(fieldErrors);
        
        if (errors.length === 0) {
            return '';
        }

        // Show individual toast for each error
        if (!combineMessages && showToast && typeof window.showToast === 'function') {
            errors.forEach(([field, message]) => {
                window.showToast('error', message);
            });
            return '';
        }

        // Combine all error messages
        const errorMessage = errors
            .map(([field, message]) => message)
            .join('; ');

        if (showToast && typeof window.showToast === 'function') {
            const header = messages.validationFailed || 'Validation failed';
            window.showToast('error', `${header}: ${errorMessage}`);
        }

        return errorMessage;
    },

    /**
     * Handle general JavaScript error
     * @param {Error} error - Error object
     * @param {Object} options - Options object
     */
    handleError(error, options = {}) {
        const {
            showToast = false,
            context = 'Application',
            rethrow = false
        } = options;

        const errorMessage = error.message || 'An unexpected error occurred';

        // Log to console
        console.error(`${context} Error:`, error);

        // Show toast if enabled
        if (showToast && typeof window.showToast === 'function') {
            window.showToast('error', errorMessage);
        }

        // Report to error tracking service (if configured)
        this.reportError(error, context);

        // Rethrow if needed
        if (rethrow) {
            throw error;
        }
    },

    /**
     * Create standard AJAX error handler
     * @param {Object} options - Options object
     * @returns {Function} Error handler function
     */
    createAjaxErrorHandler(options = {}) {
        return (xhr, textStatus, errorThrown) => {
            return this.handleAjaxError(xhr, options);
        };
    },

    /**
     * Report error to tracking service (placeholder)
     * @param {Error} error - Error object
     * @param {string} context - Error context
     */
    reportError(error, context) {
        // TODO: Implement error reporting to service (e.g., Sentry, LogRocket)
        // For now, just log to console in production
        if (!this.isDevelopment()) {
            console.error('Error reported:', {
                context,
                message: error.message,
                stack: error.stack
            });
        }
    },

    /**
     * Check if in development mode
     * @returns {boolean} True if development
     */
    isDevelopment() {
        return window.location.hostname === 'localhost' || 
               window.location.hostname === '127.0.0.1';
    },

    /**
     * Wrap function with error handling
     * @param {Function} fn - Function to wrap
     * @param {Object} options - Options object
     * @returns {Function} Wrapped function
     */
    wrap(fn, options = {}) {
        return (...args) => {
            try {
                return fn(...args);
            } catch (error) {
                this.handleError(error, options);
                return null;
            }
        };
    },

    /**
     * Wrap async function with error handling
     * @param {Function} fn - Async function to wrap
     * @param {Object} options - Options object
     * @returns {Function} Wrapped async function
     */
    wrapAsync(fn, options = {}) {
        return async (...args) => {
            try {
                return await fn(...args);
            } catch (error) {
                this.handleError(error, options);
                return null;
            }
        };
    }
};

// Export for use in other scripts
if (typeof window !== 'undefined') {
    window.ErrorHandler = ErrorHandler;
}

// Support module export if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ErrorHandler;
}

