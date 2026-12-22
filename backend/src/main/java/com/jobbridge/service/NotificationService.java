package com.jobbridge.service;

import com.jobbridge.dto.response.ApiResponses.NotificationResponse;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.entity.User;
import com.jobbridge.enums.NotificationType;

public interface NotificationService {
    void createNotification(User recipient, NotificationType type, String title, String message, String link);
    PageResponse<NotificationResponse> getUserNotifications(Long userId, int page, int size);
    long getUnreadCount(Long userId);
    NotificationResponse markAsRead(Long userId, Long notificationId);
    void markAllAsRead(Long userId);
}
