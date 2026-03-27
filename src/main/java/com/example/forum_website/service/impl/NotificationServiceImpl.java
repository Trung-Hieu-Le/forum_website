package com.example.forum_website.service.impl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.forum_website.dto.NotificationDto;
import com.example.forum_website.model.Notification;
import com.example.forum_website.model.User;
import com.example.forum_website.repository.NotificationRepository;
import com.example.forum_website.repository.UserRepository;
import com.example.forum_website.service.NotificationService;
import com.example.forum_website.util.MessageUtil;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class NotificationServiceImpl implements NotificationService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    @Autowired
    private NotificationRepository notificationRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private MessageUtil messageUtil;

    @Override
    @Transactional
    public void sendNotification(NotificationDto notificationDto) {
        log.info("Sending notification: type={}, message={}", notificationDto.getType(), notificationDto.getMessage());
        
        // Send WebSocket notification (real-time)
        messagingTemplate.convertAndSend("/topic/notifications", notificationDto);
        
        // Save to database for all users
        List<User> allUsers = userRepository.findAll();
        for (User user : allUsers) {
            saveNotificationForUser(user, notificationDto);
        }
    }

    @Override
    public void sendNotificationToUser(String username, NotificationDto notification) {
        log.info("Sending notification to user {}: type={}, message={}", 
                username, notification.getType(), notification.getMessage());
        // Send to specific user queue
        messagingTemplate.convertAndSendToUser(username, "/queue/notifications", notification);
    }

    @Override
    public void notifyNewThread(Long threadId, String title, String author) {
        NotificationDto notification = createNewThreadNotification(title, author, threadId);
        sendNotification(notification);
    }

    @Override
    public void notifyNewComment(Long threadId, Long commentId, String threadTitle, String author) {
        NotificationDto notification = createNewCommentNotification(threadTitle, author, threadId, commentId);
        sendNotification(notification);
    }

    @Override
    public void notifyThreadUpdate(Long threadId, String title, String author) {
        NotificationDto notification = createThreadUpdatedNotification(title, author, threadId);
        sendNotification(notification);
    }
    
    private NotificationDto createNewThreadNotification(String title, String author, Long threadId) {
        String notificationTitle = messageUtil.getMessage("notification.newThread.title", null);
        String notificationMessage = messageUtil.getMessage("notification.newThread.message", new Object[]{author, title});
        return new NotificationDto(
            "NEW_THREAD",
            notificationTitle,
            notificationMessage,
            "/thread/" + threadId,
            author,
            threadId,
            LocalDateTime.now()
        );
    }
    
    private NotificationDto createNewCommentNotification(String threadTitle, String author, Long threadId, Long commentId) {
        String notificationTitle = messageUtil.getMessage("notification.newComment.title", null);
        String notificationMessage = messageUtil.getMessage("notification.newComment.message", new Object[]{author, threadTitle});
        return new NotificationDto(
            "NEW_COMMENT",
            notificationTitle,
            notificationMessage,
            "/thread/" + threadId + "#comment-" + commentId,
            author,
            commentId,
            LocalDateTime.now()
        );
    }
    
    private NotificationDto createThreadUpdatedNotification(String title, String author, Long threadId) {
        String notificationTitle = messageUtil.getMessage("notification.threadUpdated.title", null);
        String notificationMessage = messageUtil.getMessage("notification.threadUpdated.message", new Object[]{author, title});
        return new NotificationDto(
            "THREAD_UPDATED",
            notificationTitle,
            notificationMessage,
            "/thread/" + threadId,
            author,
            threadId,
            LocalDateTime.now()
        );
    }
    
    // Database operations
    
    private void saveNotificationForUser(User user, NotificationDto dto) {
        Notification notification = new Notification();
        notification.setUser(user);
        notification.setType(dto.getType());
        notification.setTitle(dto.getTitle());
        notification.setMessage(dto.getMessage());
        notification.setUrl(dto.getUrl());
        notification.setAuthorName(dto.getAuthor());
        notification.setItemId(dto.getItemId());
        notification.setIsRead(false);
        notificationRepository.save(notification);
    }
    
    @Override
    public List<Notification> getUserNotifications(Long userId, int limit) {
        Pageable pageable = PageRequest.of(0, limit, Sort.by("createdAt").descending());
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
    }
    
    @Override
    public Long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsRead(userId, false);
    }
    
    @Override
    @Transactional
    public void markAsRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(notification -> {
            notification.setIsRead(true);
            notificationRepository.save(notification);
        });
    }
    
    @Override
    @Transactional
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsReadByUserId(userId);
    }
    
    @Override
    @Transactional
    public void deleteAllByUserId(Long userId) {
        notificationRepository.deleteAllByUserId(userId);
    }
}


