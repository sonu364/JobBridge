package com.jobbridge.service;

import com.jobbridge.dto.request.AuthRequests.*;
import com.jobbridge.dto.response.AuthResponses.*;

public interface AuthService {
    AuthResponse registerCandidate(RegisterCandidateRequest request);
    AuthResponse registerRecruiter(RegisterRecruiterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse refreshToken(RefreshTokenRequest request);
    void logout(Long userId);
    MessageResponse verifyEmail(String token);
    MessageResponse forgotPassword(ForgotPasswordRequest request);
    MessageResponse resetPassword(ResetPasswordRequest request);
    UserResponse getCurrentUserProfile(Long userId);
    UserResponse updateUserProfile(Long userId, UpdateUserRequest request);
    void changePassword(Long userId, ChangePasswordRequest request);
}
