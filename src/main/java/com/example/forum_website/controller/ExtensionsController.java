package com.example.forum_website.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;

import com.example.forum_website.dto.ApiResponse;
import com.example.forum_website.dto.GuessLetterDto;
import com.example.forum_website.dto.HangmanGameDto;
import com.example.forum_website.enums.ToastType;
import com.example.forum_website.service.HangmanService;
import com.example.forum_website.util.MessageUtil;

import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Controller
public class ExtensionsController {
    
    @Autowired
    private HangmanService hangmanService;
    
    @Autowired
    private MessageUtil messageUtil;
    
    @GetMapping("/extensions")
    public String extensions(Model model) {
        return "client/extensions";
    }
    
    @GetMapping("/extensions/hangman")
    public String hangman(Model model) {
        return "client/extensions/hangman";
    }
    
    @PostMapping("/api/extensions/hangman/start")
    @ResponseBody
    public ApiResponse startHangmanGame() {
        try {
            HangmanGameDto game = hangmanService.startNewGame();
            Map<String, Object> data = new java.util.HashMap<>();
            data.put("game", game);
            return new ApiResponse("ok", ToastType.SUCCESS, null, data);
        } catch (Exception e) {
            log.error("Error starting hangman game: {}", e.getMessage());
            String errorMessage = messageUtil.resolveErrorMessage(e);
            return new ApiResponse("error", ToastType.ERROR, errorMessage);
        }
    }
    
    @PostMapping("/api/extensions/hangman/guess")
    @ResponseBody
    public ApiResponse guessLetter(@Valid @RequestBody GuessLetterDto guessLetterDto, BindingResult result) {
        if (result.hasErrors()) {
            String validationMessage = messageUtil.getMessage("validation.failed", null);
            return new ApiResponse("error", ToastType.ERROR, validationMessage);
        }
        
        try {
            HangmanGameDto game = hangmanService.guessLetter(guessLetterDto);
            Map<String, Object> data = new java.util.HashMap<>();
            data.put("game", game);
            return new ApiResponse("ok", ToastType.SUCCESS, null, data);
        } catch (Exception e) {
            log.error("Error guessing letter: {}", e.getMessage());
            String errorMessage = messageUtil.resolveErrorMessage(e);
            return new ApiResponse("error", ToastType.ERROR, errorMessage);
        }
    }
    
    @GetMapping("/api/extensions/hangman/game/{gameId}")
    @ResponseBody
    public ApiResponse getGame(@PathVariable String gameId) {
        try {
            HangmanGameDto game = hangmanService.getGame(gameId);
            Map<String, Object> data = new java.util.HashMap<>();
            data.put("game", game);
            return new ApiResponse("ok", ToastType.SUCCESS, null, data);
        } catch (Exception e) {
            log.error("Error getting game: {}", e.getMessage());
            String errorMessage = messageUtil.resolveErrorMessage(e);
            return new ApiResponse("error", ToastType.ERROR, errorMessage);
        }
    }
}

