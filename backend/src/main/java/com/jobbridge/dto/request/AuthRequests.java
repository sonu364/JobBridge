package com.jobbridge.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

public final class AuthRequests {
    private AuthRequests() {}

    @Data
    public static class RegisterCandidateRequest {
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120)
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 150)
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 64, message = "Password must be between 8 and 64 characters")
        private String password;

        @Size(max = 25)
        private String phone;

        @Size(max = 150)
        private String location;

        @Size(max = 200)
        private String headline;
    }

    @Data
    public static class RegisterRecruiterRequest {
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120)
        private String fullName;

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        @Size(max = 150)
        private String email;

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 64, message = "Password must be between 8 and 64 characters")
        private String password;

        @Size(max = 25)
        private String phone;

        @NotBlank(message = "Company name is required")
        @Size(max = 150)
        private String companyName;

        @Size(max = 100)
        private String industry;

        @Size(max = 150)
        private String companyLocation;

        @Size(max = 120)
        private String designation;
    }

    @Data
    public static class LoginRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;
    }

    @Data
    public static class RefreshTokenRequest {
        @NotBlank(message = "Refresh token is required")
        private String refreshToken;
    }

    @Data
    public static class ForgotPasswordRequest {
        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email address")
        private String email;
    }

    @Data
    public static class ResetPasswordRequest {
        @NotBlank(message = "Reset token is required")
        private String token;

        @NotBlank(message = "New password is required")
        @Size(min = 8, max = 64, message = "Password must be between 8 and 64 characters")
        private String newPassword;
    }

    @Data
    public static class ChangePasswordRequest {
        @NotBlank(message = "Current password is required")
        private String currentPassword;

        @NotBlank(message = "New password is required")
        @Size(min = 8, max = 64, message = "Password must be between 8 and 64 characters")
        private String newPassword;
    }

    @Data
    public static class UpdateUserRequest {
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120)
        private String fullName;

        @Size(max = 25)
        private String phone;
    }

    @Data
    public static class ContactRequest {
        @NotBlank(message = "Name is required")
        @Size(max = 120)
        private String name;

        @NotBlank(message = "Email is required")
        @Email
        private String email;

        @NotBlank(message = "Subject is required")
        @Size(max = 200)
        private String subject;

        @NotBlank(message = "Message is required")
        @Size(max = 2000)
        private String message;
    }
}
