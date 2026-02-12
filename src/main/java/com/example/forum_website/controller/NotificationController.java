package com.example.forum_website.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.forum_website.dto.ApiResponse;
import com.example.forum_website.enums.ToastType;
import com.example.forum_website.model.Notification;
import com.example.forum_website.model.User;
import com.example.forum_website.security.CustomUserDetails;
import com.example.forum_website.service.NotificationService;
import com.example.forum_website.service.UserService;
import com.example.forum_website.util.MessageUtil;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    
    @Autowired
    private NotificationService notificationService;
    
    @Autowired
    private UserService userService;
    
    @Autowired
    private MessageUtil messageUtil;
    
    @GetMapping
    @ResponseBody
    public ApiResponse getUserNotifications() {
        try {
            User currentUser = getCurrentUser();
            if (currentUser == null) {
                return new ApiResponse("error", ToastType.ERROR, 
                    messageUtil.getMessage("notification.login.required", null));
            }
            
            List<Notification> notifications = notificationService.getUserNotifications(currentUser.getId(), 50);
            Map<String, Object> data = new HashMap<>();
            data.put("notifications", notifications);
            
            return new ApiResponse("ok", ToastType.SUCCESS, null, data);
        } catch (Exception e) {
            log.error("Error fetching notifications: {}", e.getMessage());
            return new ApiResponse("error", ToastType.ERROR, 
                messageUtil.getMessage("notification.error.load", null));
        }
    }
    
    @GetMapping("/unread-count")
    @ResponseBody
    public ApiResponse getUnreadCount() {
        try {
            User currentUser = getCurrentUser();
            if (currentUser == null) {
                Map<String, Object> data = new HashMap<>();
                data.put("count", 0L);
                return new ApiResponse("ok", ToastType.SUCCESS, null, data);
            }
            
            Long count = notificationService.getUnreadCount(currentUser.getId());
            Map<String, Object> data = new HashMap<>();
            data.put("count", count);
            
            return new ApiResponse("ok", ToastType.SUCCESS, null, data);
        } catch (Exception e) {
            log.error("Error fetching unread count: {}", e.getMessage());
            Map<String, Object> data = new HashMap<>();
            data.put("count", 0L);
            return new ApiResponse("ok", ToastType.SUCCESS, null, data);
        }
    }
    
    @PutMapping("/{id}/read")
    @ResponseBody
    public ApiResponse markAsRead(@PathVariable Long id) {
        try {
            notificationService.markAsRead(id);
            return new ApiResponse("ok", ToastType.SUCCESS, 
                messageUtil.getMessage("notification.markedRead", null));
        } catch (Exception e) {
            log.error("Error marking notification as read: {}", e.getMessage());
            return new ApiResponse("error", ToastType.ERROR, 
                messageUtil.getMessage("notification.error.generic", null));
        }
    }
    
    @PutMapping("/mark-all-read")
    @ResponseBody
    public ApiResponse markAllAsRead() {
        try {
            User currentUser = getCurrentUser();
            if (currentUser == null) {
                return new ApiResponse("error", ToastType.ERROR, 
                    messageUtil.getMessage("notification.login.required", null));
            }
            
            notificationService.markAllAsRead(currentUser.getId());
            return new ApiResponse("ok", ToastType.SUCCESS, 
                messageUtil.getMessage("notification.markedAllRead", null));
        } catch (Exception e) {
            log.error("Error marking all as read: {}", e.getMessage());
            return new ApiResponse("error", ToastType.ERROR, 
                messageUtil.getMessage("notification.error.generic", null));
        }
    }
    
    @DeleteMapping("/clear-all")
    @ResponseBody
    public ApiResponse clearAll() {
        try {
            User currentUser = getCurrentUser();
            if (currentUser == null) {
                return new ApiResponse("error", ToastType.ERROR, 
                    messageUtil.getMessage("notification.login.required", null));
            }
            
            notificationService.deleteAllByUserId(currentUser.getId());
            return new ApiResponse("ok", ToastType.SUCCESS, 
                messageUtil.getMessage("notification.deletedAll", null));
        } catch (Exception e) {
            log.error("Error clearing notifications: {}", e.getMessage());
            return new ApiResponse("error", ToastType.ERROR, 
                messageUtil.getMessage("notification.error.generic", null));
        }
    }
    
    private User getCurrentUser() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated()) {
                return null;
            }
            
            Object principal = authentication.getPrincipal();
            if (principal instanceof CustomUserDetails) {
                CustomUserDetails userDetails = (CustomUserDetails) principal;
                return userService.getUserById(userDetails.getId());
            }
            
            return null;
        } catch (Exception e) {
            log.error("Error getting current user: {}", e.getMessage());
            return null;
        }
    }
}

