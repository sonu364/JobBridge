package com.jobbridge.controller;

import com.jobbridge.dto.request.AuthRequests.*;
import com.jobbridge.dto.response.AuthResponses.MessageResponse;
import com.jobbridge.dto.response.AuthResponses.UserResponse;
import com.jobbridge.security.SecurityUtils;
import com.jobbridge.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "Current user account settings and contact inquiries")
public class UserController {

    private final AuthService authService;

    @GetMapping("/me")
    @Operation(summary = "Get the currently authenticated user's profile summary")
    public ResponseEntity<UserResponse> getMe() {
        return ResponseEntity.ok(authService.getCurrentUserProfile(SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/me")
    @Operation(summary = "Update basic user account information")
    public ResponseEntity<UserResponse> updateMe(@Valid @RequestBody UpdateUserRequest request) {
        return ResponseEntity.ok(authService.updateUserProfile(SecurityUtils.getCurrentUserId(), request));
    }

    @PatchMapping("/me/password")
    @Operation(summary = "Change the authenticated user's password")
    public ResponseEntity<MessageResponse> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(SecurityUtils.getCurrentUserId(), request);
        return ResponseEntity.ok(new MessageResponse("Password updated successfully."));
    }

    @PostMapping("/contact")
    @Operation(summary = "Submit a public contact inquiry")
    public ResponseEntity<MessageResponse> submitContact(@Valid @RequestBody ContactRequest request) {
        log.info("Contact inquiry received from {} <{}>: {}", request.getName(), request.getEmail(), request.getSubject());
        return ResponseEntity.ok(new MessageResponse("Thank you for reaching out! Our team will respond within 1 business day."));
    }
}
