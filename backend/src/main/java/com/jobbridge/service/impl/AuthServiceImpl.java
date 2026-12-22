package com.jobbridge.service.impl;

import com.jobbridge.dto.request.AuthRequests.*;
import com.jobbridge.dto.response.AuthResponses.*;
import com.jobbridge.entity.CandidateProfile;
import com.jobbridge.entity.Company;
import com.jobbridge.entity.RecruiterProfile;
import com.jobbridge.entity.User;
import com.jobbridge.enums.AccountStatus;
import com.jobbridge.enums.NotificationType;
import com.jobbridge.enums.Role;
import com.jobbridge.exception.BadRequestException;
import com.jobbridge.exception.DuplicateResourceException;
import com.jobbridge.exception.ForbiddenException;
import com.jobbridge.exception.ResourceNotFoundException;
import com.jobbridge.mapper.EntityMapper;
import com.jobbridge.repository.CandidateProfileRepository;
import com.jobbridge.repository.CompanyRepository;
import com.jobbridge.repository.RecruiterProfileRepository;
import com.jobbridge.repository.UserRepository;
import com.jobbridge.security.CustomUserDetails;
import com.jobbridge.security.JwtTokenProvider;
import com.jobbridge.service.AuthService;
import com.jobbridge.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final CompanyRepository companyRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final NotificationService notificationService;
    private final EntityMapper mapper;

    @Override
    @Transactional
    public AuthResponse registerCandidate(RegisterCandidateRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email already exists.");
        }

        String verificationToken = UUID.randomUUID().toString();
        User user = User.builder()
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .phone(request.getPhone())
                .role(Role.CANDIDATE)
                .status(AccountStatus.ACTIVE)
                .emailVerified(false)
                .verificationToken(verificationToken)
                .build();
        user = userRepository.save(user);

        CandidateProfile profile = CandidateProfile.builder()
                .user(user)
                .location(request.getLocation())
                .headline(request.getHeadline())
                .yearsOfExperience(0)
                .openToWork(true)
                .build();
        profile = candidateProfileRepository.save(profile);

        notificationService.createNotification(
                user,
                NotificationType.SYSTEM,
                "Welcome to JobBridge!",
                "Complete your profile, add your skills, and upload a PDF resume to get matched with top roles.",
                "/candidate/profile"
        );

        log.info("Registered new candidate: {} (verification token preview: {})", normalizedEmail, verificationToken);
        return issueTokens(user, profile.getId(), null, null, verificationToken);
    }

    @Override
    @Transactional
    public AuthResponse registerRecruiter(RegisterRecruiterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email already exists.");
        }

        String verificationToken = UUID.randomUUID().toString();
        User user = User.builder()
                .email(normalizedEmail)
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .phone(request.getPhone())
                .role(Role.RECRUITER)
                .status(AccountStatus.PENDING_APPROVAL)
                .emailVerified(false)
                .verificationToken(verificationToken)
                .build();
        user = userRepository.save(user);

        Company company = Company.builder()
                .name(request.getCompanyName().trim())
                .industry(request.getIndustry())
                .location(request.getCompanyLocation())
                .headquarters(request.getCompanyLocation())
                .build();
        company = companyRepository.save(company);

        RecruiterProfile profile = RecruiterProfile.builder()
                .user(user)
                .company(company)
                .designation(request.getDesignation())
                .approved(false)
                .build();
        profile = recruiterProfileRepository.save(profile);

        notificationService.createNotification(
                user,
                NotificationType.SYSTEM,
                "Recruiter Account Submitted",
                "Your recruiter account is pending admin approval. You can complete your company profile in the meantime.",
                "/recruiter/company"
        );

        // Notify admins about the pending recruiter approval
        for (User admin : userRepository.findByRole(Role.ADMIN)) {
            notificationService.createNotification(
                    admin,
                    NotificationType.SYSTEM,
                    "New Recruiter Pending Approval",
                    user.getFullName() + " from " + company.getName() + " registered as a recruiter.",
                    "/admin/approvals"
            );
        }

        log.info("Registered new recruiter: {} (company: {})", normalizedEmail, company.getName());
        return issueTokens(user, profile.getId(), false, company, verificationToken);
    }

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (user.getStatus() == AccountStatus.SUSPENDED) {
            throw new ForbiddenException("Your account has been suspended. Please contact support.");
        }

        return buildAuthResponseForUser(user, null);
    }

    @Override
    @Transactional
    public AuthResponse refreshToken(RefreshTokenRequest request) {
        String token = request.getRefreshToken();
        if (!jwtTokenProvider.validateToken(token) || !"REFRESH".equals(jwtTokenProvider.getTokenType(token))) {
            throw new BadRequestException("Invalid or expired refresh token. Please sign in again.");
        }

        User user = userRepository.findByRefreshToken(token)
                .orElseThrow(() -> new BadRequestException("Refresh token has been revoked. Please sign in again."));

        if (user.getStatus() == AccountStatus.SUSPENDED) {
            throw new ForbiddenException("Your account has been suspended.");
        }

        return buildAuthResponseForUser(user, null);
    }

    @Override
    @Transactional
    public void logout(Long userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setRefreshToken(null);
            userRepository.save(user);
        });
    }

    @Override
    @Transactional
    public MessageResponse verifyEmail(String token) {
        User user = userRepository.findByVerificationToken(token)
                .orElseThrow(() -> new BadRequestException("Invalid or already used verification token."));
        user.setEmailVerified(true);
        user.setVerificationToken(null);
        userRepository.save(user);
        return new MessageResponse("Email verified successfully.");
    }

    @Override
    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail).orElse(null);

        if (user == null) {
            // Avoid leaking whether an email address exists in the system
            return new MessageResponse("If an account exists with this email, a password reset link has been generated.");
        }

        String resetToken = UUID.randomUUID().toString();
        user.setResetPasswordToken(resetToken);
        user.setResetTokenExpiry(LocalDateTime.now().plusHours(1));
        userRepository.save(user);

        log.info("Generated password reset token for {}: {}", normalizedEmail, resetToken);
        // Since we intentionally don't wire a paid external email provider, return tokenPreview for local demo testing
        return MessageResponse.builder()
                .message("Password reset token generated. It expires in 1 hour.")
                .tokenPreview(resetToken)
                .build();
    }

    @Override
    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByResetPasswordToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid password reset token."));

        if (user.getResetTokenExpiry() == null || user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Password reset token has expired. Please request a new one.");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setResetPasswordToken(null);
        user.setResetTokenExpiry(null);
        user.setRefreshToken(null); // Revoke existing sessions
        userRepository.save(user);

        return new MessageResponse("Password reset successfully. You can now sign in with your new password.");
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        return toEnrichedUserResponse(user);
    }

    @Override
    @Transactional
    public UserResponse updateUserProfile(Long userId, UpdateUserRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone());
        userRepository.save(user);
        return toEnrichedUserResponse(user);
    }

    @Override
    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        user.setRefreshToken(null);
        userRepository.save(user);
    }

    private AuthResponse buildAuthResponseForUser(User user, String verificationTokenPreview) {
        Long profileId = null;
        Boolean approved = null;
        Company company = null;

        if (user.getRole() == Role.CANDIDATE) {
            CandidateProfile profile = candidateProfileRepository.findByUserId(user.getId()).orElse(null);
            if (profile != null) profileId = profile.getId();
        } else if (user.getRole() == Role.RECRUITER) {
            RecruiterProfile profile = recruiterProfileRepository.findByUserId(user.getId()).orElse(null);
            if (profile != null) {
                profileId = profile.getId();
                approved = profile.isApproved();
                company = profile.getCompany();
            }
        }

        return issueTokens(user, profileId, approved, company, verificationTokenPreview);
    }

    private AuthResponse issueTokens(User user, Long profileId, Boolean recruiterApproved, Company company, String verificationTokenPreview) {
        CustomUserDetails details = new CustomUserDetails(user);
        String accessToken = jwtTokenProvider.generateAccessToken(details);
        String refreshToken = jwtTokenProvider.generateRefreshToken(details);

        user.setRefreshToken(refreshToken);
        userRepository.save(user);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .expiresIn(jwtTokenProvider.getAccessExpirationMs())
                .user(mapper.toUserResponse(user, profileId, recruiterApproved, company))
                .verificationTokenPreview(verificationTokenPreview)
                .build();
    }

    private UserResponse toEnrichedUserResponse(User user) {
        if (user.getRole() == Role.CANDIDATE) {
            CandidateProfile cp = candidateProfileRepository.findByUserId(user.getId()).orElse(null);
            return mapper.toUserResponse(user, cp != null ? cp.getId() : null, null, null);
        } else if (user.getRole() == Role.RECRUITER) {
            RecruiterProfile rp = recruiterProfileRepository.findByUserId(user.getId()).orElse(null);
            return mapper.toUserResponse(user,
                    rp != null ? rp.getId() : null,
                    rp != null ? rp.isApproved() : false,
                    rp != null ? rp.getCompany() : null);
        }
        return mapper.toUserResponse(user, null, null, null);
    }
}
