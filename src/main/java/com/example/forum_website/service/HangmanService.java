package com.example.forum_website.service;

import com.example.forum_website.dto.GuessLetterDto;
import com.example.forum_website.dto.HangmanGameDto;

public interface HangmanService {
    HangmanGameDto startNewGame();
    HangmanGameDto guessLetter(GuessLetterDto guessLetterDto);
    HangmanGameDto getGame(String gameId);
}

