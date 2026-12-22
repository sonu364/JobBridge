package com.jobbridge.dto.response;

import com.jobbridge.enums.AccountStatus;
import com.jobbridge.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public final class AuthResponses {
    private AuthResponses() {}

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AuthResponse {
        private String accessToken;
        private String refreshToken;
        private String tokenType;
        private long expiresIn;
        private UserResponse user;
        private String verificationTokenPreview;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserResponse {
        private Long id;
        private String email;
        private String fullName;
        private String phone;
        private Role role;
        private AccountStatus status;
        private boolean emailVerified;
        private Boolean recruiterApproved;
        private Long profileId;
        private Long companyId;
        private String companyName;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MessageResponse {
        private String message;
        private String tokenPreview;

        public MessageResponse(String message) {
            this.message = message;
        }
    }
}
