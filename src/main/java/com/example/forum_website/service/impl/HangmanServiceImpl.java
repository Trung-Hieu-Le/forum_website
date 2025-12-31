package com.example.forum_website.service.impl;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.forum_website.dto.GuessLetterDto;
import com.example.forum_website.dto.HangmanGameDto;
import com.example.forum_website.service.HangmanService;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class HangmanServiceImpl implements HangmanService {
    
    // In-memory storage for game states (in production, use Redis or database)
    private final ConcurrentHashMap<String, HangmanGameDto> gameStorage = new ConcurrentHashMap<>();
    
    // Word list with words from 5 to 20 letters
    private static final List<String> WORD_LIST = Arrays.asList(
        "apple", "banana", "computer", "elephant", "guitar", "keyboard",
        "mountain", "ocean", "piano", "rainbow", "sunshine", "telescope",
        "umbrella", "volcano", "waterfall", "xylophone", "zebra",
        "adventure", "beautiful", "challenge", "discovery", "education",
        "fantastic", "generation", "happiness", "important", "journey",
        "knowledge", "landscape", "magnificent", "necessary", "opportunity",
        "peaceful", "question", "remarkable", "successful", "technology",
        "understanding", "wonderful", "excellent", "yesterday", "zeppelin",
        "application", "beautifully", "challenging", "development", "environment",
        "extraordinary", "fundamental", "generation", "hospitality", "imagination",
        "knowledgeable", "laboratory", "mathematics", "neighborhood", "opportunity",
        "partnership", "qualification", "relationship", "sophisticated", "transportation",
        "understanding", "vulnerability", "wonderfully", "extraordinary", "yesterday"
    );
    
    private final Random random = new Random();
    
    @Override
    public HangmanGameDto startNewGame() {
        String word = generateRandomWord();
        String gameId = UUID.randomUUID().toString();
        
        HangmanGameDto game = new HangmanGameDto();
        game.setWord(word);
        game.setDisplayWord(generateDisplayWord(word, new ArrayList<>()));
        game.setGuessedLetters(new ArrayList<>());
        game.setWrongGuesses(0);
        game.setMaxWrongGuesses(8);
        game.setGameWon(false);
        game.setGameLost(false);
        game.setGameId(gameId);
        
        gameStorage.put(gameId, game);
        log.info("Started new hangman game: gameId={}, wordLength={}", gameId, word.length());
        
        return game;
    }
    
    @Override
    public HangmanGameDto guessLetter(GuessLetterDto guessLetterDto) {
        String gameId = guessLetterDto.getGameId();
        HangmanGameDto game = gameStorage.get(gameId);
        
        if (game == null) {
            throw new RuntimeException("Game not found");
        }
        
        if (game.isGameWon() || game.isGameLost()) {
            return game; // Game already finished
        }
        
        char letter = Character.toUpperCase(guessLetterDto.getLetter().charAt(0));
        
        // Check if letter was already guessed
        if (game.getGuessedLetters().contains(letter)) {
            return game; // Already guessed, return current state
        }
        
        // Add to guessed letters
        game.getGuessedLetters().add(letter);
        
        String word = game.getWord();
        boolean isCorrect = word.indexOf(Character.toLowerCase(letter)) >= 0 || 
                           word.indexOf(Character.toUpperCase(letter)) >= 0;
        
        if (!isCorrect) {
            game.setWrongGuesses(game.getWrongGuesses() + 1);
        }
        
        // Update display word
        game.setDisplayWord(generateDisplayWord(word, game.getGuessedLetters()));
        
        // Check win condition - compare without spaces
        String displayWordNoSpaces = game.getDisplayWord().replaceAll(" ", "");
        if (displayWordNoSpaces.equals(word.toUpperCase())) {
            game.setGameWon(true);
        }
        
        // Check lose condition
        if (game.getWrongGuesses() >= game.getMaxWrongGuesses()) {
            game.setGameLost(true);
            // Reveal the word with spaces for display
            game.setDisplayWord(word.toUpperCase().chars()
                .mapToObj(c -> String.valueOf((char) c))
                .collect(Collectors.joining(" ")));
        }
        
        gameStorage.put(gameId, game);
        log.debug("Letter guessed: gameId={}, letter={}, correct={}, wrongGuesses={}", 
                  gameId, letter, isCorrect, game.getWrongGuesses());
        
        return game;
    }
    
    @Override
    public HangmanGameDto getGame(String gameId) {
        HangmanGameDto game = gameStorage.get(gameId);
        if (game == null) {
            throw new RuntimeException("Game not found");
        }
        return game;
    }
    
    private String generateRandomWord() {
        List<String> validWords = WORD_LIST.stream()
            .filter(word -> word.length() >= 5 && word.length() <= 20)
            .collect(Collectors.toList());
        
        return validWords.get(random.nextInt(validWords.size()));
    }
    
    private String generateDisplayWord(String word, List<Character> guessedLetters) {
        return word.chars()
            .mapToObj(c -> {
                char upper = Character.toUpperCase((char) c);
                char lower = Character.toLowerCase((char) c);
                if (guessedLetters.contains(upper) || guessedLetters.contains(lower)) {
                    return String.valueOf(upper);
                }
                return "_";
            })
            .collect(Collectors.joining(" "));
    }
}

