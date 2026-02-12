package com.example.forum_website.controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.stereotype.Controller;

import com.example.forum_website.dto.NotificationDto;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@Controller
public class WebSocketController {

    @MessageMapping("/notify")
    @SendTo("/topic/notifications")
    public NotificationDto handleNotification(NotificationDto notification) {
        log.info("Received notification via WebSocket: {}", notification);
        return notification;
    }

    @MessageMapping("/user/notify")
    @SendToUser("/queue/notifications")
    public NotificationDto handleUserNotification(NotificationDto notification) {
        log.info("Received user notification via WebSocket: {}", notification);
        return notification;
    }
}


