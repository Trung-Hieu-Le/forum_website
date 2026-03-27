package com.example.forum_website.service;

import java.util.List;

import com.example.forum_website.dto.NotificationDto;
import com.example.forum_website.model.Notification;

public interface NotificationService {
    void sendNotification(NotificationDto notification);
    void sendNotificationToUser(String username, NotificationDto notification);
    void notifyNewThread(Long threadId, String title, String author);
    void notifyNewComment(Long threadId, Long commentId, String threadTitle, String author);
    void notifyThreadUpdate(Long threadId, String title, String author);
    
    // Database operations
    List<Notification> getUserNotifications(Long userId, int limit);
    Long getUnreadCount(Long userId);
    void markAsRead(Long notificationId);
    void markAllAsRead(Long userId);
    void deleteAllByUserId(Long userId);
}


