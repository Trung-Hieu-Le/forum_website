$(document).ready(function() {
    let currentGame = null;
    let nextWordTimeout = null;
    let countdownInterval = null;
    let countdownSeconds = 5;
    
    // Hangman SVG stages (8 stages for 8 wrong guesses)
    function getHangmanSVG(stage) {
        const svg = '<svg width="200" height="250" viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg">' +
            // Gallows (always shown)
            '<line x1="20" y1="230" x2="80" y2="230" stroke="#8B4513" stroke-width="4"/>' +
            '<line x1="50" y1="230" x2="50" y2="20" stroke="#8B4513" stroke-width="4"/>' +
            '<line x1="50" y1="20" x2="150" y2="20" stroke="#8B4513" stroke-width="4"/>' +
            '<line x1="150" y1="20" x2="150" y2="50" stroke="#8B4513" stroke-width="4"/>' +
            // Rope
            (stage >= 1 ? '<line x1="150" y1="50" x2="150" y2="80" stroke="#654321" stroke-width="2"/>' : '') +
            // Head
            (stage >= 2 ? '<circle cx="150" cy="100" r="20" stroke="#000" stroke-width="3" fill="none"/>' : '') +
            // Body
            (stage >= 3 ? '<line x1="150" y1="120" x2="150" y2="180" stroke="#000" stroke-width="3"/>' : '') +
            // Left arm
            (stage >= 4 ? '<line x1="150" y1="140" x2="120" y2="160" stroke="#000" stroke-width="3"/>' : '') +
            // Right arm
            (stage >= 5 ? '<line x1="150" y1="140" x2="180" y2="160" stroke="#000" stroke-width="3"/>' : '') +
            // Left leg
            (stage >= 6 ? '<line x1="150" y1="180" x2="120" y2="220" stroke="#000" stroke-width="3"/>' : '') +
            // Right leg
            (stage >= 7 ? '<line x1="150" y1="180" x2="180" y2="220" stroke="#000" stroke-width="3"/>' : '') +
            // Face (sad when game over)
            (stage >= 8 ? '<g><circle cx="145" cy="95" r="3" fill="#000"/><circle cx="155" cy="95" r="3" fill="#000"/><path d="M 140 105 Q 150 110 160 105" stroke="#000" stroke-width="2" fill="none"/></g>' : 
             stage >= 2 ? '<g><circle cx="145" cy="95" r="3" fill="#000"/><circle cx="155" cy="95" r="3" fill="#000"/><path d="M 140 105 Q 150 100 160 105" stroke="#000" stroke-width="2" fill="none"/></g>' : '') +
            '</svg>';
        return svg;
    }
    
    // Initialize alphabet buttons
    function initializeAlphabet() {
        const alphabetContainer = $('#alphabet-buttons');
        alphabetContainer.empty();
        
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        for (let i = 0; i < alphabet.length; i++) {
            const letter = alphabet[i];
            const button = $('<button>')
                .addClass('btn btn-outline-primary')
                .text(letter)
                .attr('data-letter', letter)
                .on('click', function() {
                    if (!$(this).prop('disabled') && currentGame && !currentGame.gameWon && !currentGame.gameLost) {
                        guessLetter(letter);
                    }
                });
            alphabetContainer.append(button);
        }
    }
    
    // Start a new game
    function startNewGame() {
        $.ajax({
            url: '/api/extensions/hangman/start',
            type: 'POST',
            contentType: 'application/json',
            success: function(response) {
                if (response.status === 'ok' && response.data && response.data.game) {
                    currentGame = response.data.game;
                    updateGameDisplay();
                    enableAllButtons();
                    $('#next-word-btn').hide();
                    // Clear any existing countdown
                    if (countdownInterval) {
                        clearInterval(countdownInterval);
                        countdownInterval = null;
                    }
                    if (nextWordTimeout) {
                        clearTimeout(nextWordTimeout);
                        nextWordTimeout = null;
                    }
                    updateNextWordButton('Next Word', false);
                } else {
                    showToast('error', 'Failed to start game');
                }
            },
            error: function(xhr) {
                let errorMessage = 'Failed to start game';
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    errorMessage = xhr.responseJSON.message;
                }
                showToast('error', errorMessage);
            }
        });
    }
    
    // Guess a letter
    function guessLetter(letter) {
        if (!currentGame || currentGame.gameWon || currentGame.gameLost) {
            return;
        }
        
        // Disable the button immediately
        $(`button[data-letter="${letter}"]`).prop('disabled', true);
        
        $.ajax({
            url: '/api/extensions/hangman/guess',
            type: 'POST',
            contentType: 'application/json',
            data: JSON.stringify({
                letter: letter,
                gameId: currentGame.gameId
            }),
            success: function(response) {
                if (response.status === 'ok' && response.data && response.data.game) {
                    currentGame = response.data.game;
                    updateGameDisplay();
                    
                    // Disable guessed letters
                    if (currentGame.guessedLetters) {
                        currentGame.guessedLetters.forEach(function(guessedLetter) {
                            $(`button[data-letter="${guessedLetter.toUpperCase()}"]`).prop('disabled', true);
                        });
                    }
                    
                    // Check if game is finished
                    if (currentGame.gameWon) {
                        showGameStatus('Congratulations! You won!', 'game-won');
                        $('#next-word-btn').show();
                        updateNextWordButton('Next Word', false);
                    } else if (currentGame.gameLost) {
                        showGameStatus('Game Over!', 'game-lost');
                        $('#next-word-btn').show();
                        // Start countdown and show correct word for 5 seconds, then auto next
                        startCountdown();
                    }
                } else {
                    showToast('error', 'Failed to process guess');
                }
            },
            error: function(xhr) {
                // Re-enable button on error
                $(`button[data-letter="${letter}"]`).prop('disabled', false);
                let errorMessage = 'Failed to process guess';
                if (xhr.responseJSON && xhr.responseJSON.message) {
                    errorMessage = xhr.responseJSON.message;
                }
                showToast('error', errorMessage);
            }
        });
    }
    
    // Update game display
    function updateGameDisplay() {
        if (!currentGame) return;
        
        // Update word display
        $('#word-display').text(currentGame.displayWord || '');
        
        // Update wrong guesses count
        $('#wrong-guesses').text(currentGame.wrongGuesses || 0);
        
        // Update hangman image
        const wrongGuesses = currentGame.wrongGuesses || 0;
        const stageIndex = Math.min(wrongGuesses, 8);
        $('#hangman-image').html(getHangmanSVG(stageIndex));
        
        // Update game status
        if (currentGame.gameWon) {
            showGameStatus('Congratulations! You won!', 'game-won');
        } else if (currentGame.gameLost) {
            showGameStatus('Game Over!', 'game-lost');
        } else {
            showGameStatus('', '');
        }
    }
    
    // Show game status message
    function showGameStatus(message, className) {
        const statusDiv = $('#game-status');
        statusDiv.removeClass('game-won game-lost');
        if (className) {
            statusDiv.addClass(className);
        }
        statusDiv.text(message);
    }
    
    // Enable all alphabet buttons
    function enableAllButtons() {
        $('#alphabet-buttons button').prop('disabled', false);
    }
    
    // Update next word button text and state
    function updateNextWordButton(text, isCountdown) {
        const btn = $('#next-word-btn');
        btn.html(`<i class="fas fa-forward me-2"></i>${text}`);
    }
    
    // Start countdown timer
    function startCountdown() {
        // Clear any existing countdown
        if (countdownInterval) {
            clearInterval(countdownInterval);
        }
        if (nextWordTimeout) {
            clearTimeout(nextWordTimeout);
        }
        
        countdownSeconds = 5;
        updateNextWordButton(`Next Word (${countdownSeconds}s)`, true);
        
        // Update countdown every second
        countdownInterval = setInterval(function() {
            countdownSeconds--;
            if (countdownSeconds > 0) {
                updateNextWordButton(`Next Word (${countdownSeconds}s)`, true);
            } else {
                // Countdown finished, start new game
                clearInterval(countdownInterval);
                countdownInterval = null;
                updateNextWordButton('Next Word', false);
                startNewGame();
            }
        }, 1000);
        
        // Set timeout as backup
        nextWordTimeout = setTimeout(function() {
            if (countdownInterval) {
                clearInterval(countdownInterval);
                countdownInterval = null;
            }
            updateNextWordButton('Next Word', false);
            startNewGame();
        }, 5000);
    }
    
    // Next word button handler
    $('#next-word-btn').on('click', function() {
        // Clear countdown and timeout
        if (countdownInterval) {
            clearInterval(countdownInterval);
            countdownInterval = null;
        }
        if (nextWordTimeout) {
            clearTimeout(nextWordTimeout);
            nextWordTimeout = null;
        }
        updateNextWordButton('Next Word', false);
        startNewGame();
    });
    
    // Initialize on page load
    initializeAlphabet();
    // Show initial hangman (0 wrong guesses)
    $('#hangman-image').html(getHangmanSVG(0));
    startNewGame();
});

