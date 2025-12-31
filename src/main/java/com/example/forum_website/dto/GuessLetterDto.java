package com.example.forum_website.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GuessLetterDto {
    @NotBlank(message = "Letter is required")
    @Pattern(regexp = "^[A-Za-z]$", message = "Must be a single letter")
    private String letter;
    
    private String gameId;
}

