package com.example.forum_website.dto;

import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class HangmanGameDto {
    private String word;
    private String displayWord; // Word with underscores
    private List<Character> guessedLetters;
    private int wrongGuesses;
    private int maxWrongGuesses = 8;
    private boolean gameWon;
    private boolean gameLost;
    private String gameId; // Session ID or game identifier
}

