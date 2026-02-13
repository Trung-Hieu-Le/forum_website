/**
 * Home Page Script
 * Handles home page specific functionality
 */

$(document).ready(function() {
    // Initialize page data from window object
    const userAuth = window.userAuth || null;
    const currentPage = window.currentPage || 0;
    const totalPages = window.totalPages || 0;
    const messages = window.messages || {};

    // Export for use in other scripts
    window.homePageData = {
        userAuth,
        currentPage,
        totalPages,
        messages
    };

    // Log initialization (for debugging)
    if (window.console && console.log) {
        console.log('Home page initialized', {
            authenticated: userAuth !== null,
            currentPage,
            totalPages
        });
    }
});

