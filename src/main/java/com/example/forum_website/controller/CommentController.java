package com.example.forum_website.controller;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.forum_website.dto.ApiResponse;
import com.example.forum_website.dto.CreateCommentDto;
import com.example.forum_website.enums.ToastType;
import com.example.forum_website.model.Comment;
import com.example.forum_website.service.CommentService;
import com.example.forum_website.util.MessageUtil;

import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
public class CommentController {
    @Autowired
    private CommentService commentService;

    @Autowired
    private MessageUtil messageUtil;
    
    @Autowired
    private com.example.forum_website.service.NotificationService notificationService;

    @PostMapping("/api/comments")
    @ResponseBody
    public ApiResponse createComment(@Valid @RequestBody CreateCommentDto createCommentDto, BindingResult result) {
        log.info("Creating new comment for thread: {}", createCommentDto.getThreadId());
        if (result.hasErrors()) {
            Map<String, String> fieldErrors = result.getFieldErrors()
                    .stream()
                    .collect(Collectors.toMap(
                            error -> error.getField(),
                            error -> messageUtil.getMessage(error.getDefaultMessage(), null),
                            (existing, replacement) -> existing + "; " + replacement
                    ));
            String validationMessage = messageUtil.getMessage("validation.failed", null);
            Map<String, Object> errorData = new java.util.HashMap<>();
            errorData.putAll(fieldErrors);
            return new ApiResponse("error", ToastType.ERROR, validationMessage, errorData);
        }
        try {
            Comment comment = commentService.createComment(createCommentDto);
            
            // Send real-time notification to all users
            notificationService.notifyNewComment(
                comment.getThread().getId(),
                comment.getId(),
                comment.getThread().getTitle(),
                comment.getAuthor().getUsername()
            );
            
            String message = messageUtil.getMessage("comment.success", null);
            Map<String, Object> data = new java.util.HashMap<>();
            data.put("commentId", comment.getId());
            return new ApiResponse("ok", ToastType.SUCCESS, message, data);
        } catch (Exception e) {
            log.warn("Failed to create comment: {}", e.getMessage());
            String errorMessage = messageUtil.resolveErrorMessage(e);
            return new ApiResponse("error", ToastType.ERROR, errorMessage);
        }
    }

    @GetMapping("/api/comments")
    @ResponseBody
    public ApiResponse getComments(@RequestParam Long threadId) {
        log.info("Fetching comments for thread: {}", threadId);
        try {
            List<Comment> comments = commentService.getCommentsByThreadId(threadId);
            Map<String, Object> data = new java.util.HashMap<>();
            data.put("comments", comments);
            return new ApiResponse("ok", ToastType.SUCCESS, null, data);
        } catch (Exception e) {
            log.error("Error fetching comments: {}", e.getMessage());
            String errorMessage = messageUtil.resolveErrorMessage(e);
            return new ApiResponse("error", ToastType.ERROR, errorMessage);
        }
    }
}

