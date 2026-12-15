package com.localhub.notification.controller;

import com.localhub.common.ApiResponse;
import com.localhub.notification.entity.Notification;
import com.localhub.notification.service.NotificationService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ApiResponse<List<Notification>> getMyNotifications(Authentication auth) {
        return ApiResponse.ok("Notifications fetched", notificationService.getMyNotifications(auth.getName()));
    }

    @PatchMapping("/{id}/read")
    public ApiResponse<Notification> markAsRead(@PathVariable Long id, Authentication auth) {
        return ApiResponse.ok("Notification marked as read", notificationService.markAsRead(id, auth.getName()));
    }
}

