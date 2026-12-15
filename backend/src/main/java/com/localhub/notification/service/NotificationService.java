package com.localhub.notification.service;

import com.localhub.common.ResourceNotFoundException;
import com.localhub.notification.entity.Notification;
import com.localhub.notification.repository.NotificationRepository;
import com.localhub.user.entity.User;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public void notify(User recipient, String title, String message, String entityType, Long entityId) {
        Notification n = new Notification();
        n.setUser(recipient);
        n.setTitle(title);
        n.setMessage(message);
        n.setEntityType(entityType);
        n.setEntityId(entityId);
        notificationRepository.save(n);
    }

    @Transactional(readOnly = true)
    public List<Notification> getMyNotifications(String email) {
        return notificationRepository.findByUserEmailOrderByCreatedAtDesc(email);
    }

    @Transactional
    public Notification markAsRead(Long id, String email) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!n.getUser().getEmail().equals(email)) {
            throw new AccessDeniedException("Not your notification");
        }
        n.setRead(true);
        return notificationRepository.save(n);
    }
}

