package com.example.forum_website.dto;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDto {
    private String type; // "NEW_THREAD", "NEW_COMMENT", "THREAD_UPDATED", etc.
    private String title;
    private String message;
    private String url;
    private String author;
    private Long itemId; // thread ID or comment ID
    private LocalDateTime timestamp;
    
    // Factory methods moved to service layer to use MessageUtil for i18n
}


