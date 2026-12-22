package com.jobbridge;

import com.jobbridge.dto.request.AuthRequests.RegisterCandidateRequest;
import com.jobbridge.exception.DuplicateResourceException;
import com.jobbridge.repository.UserRepository;
import com.jobbridge.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock private UserRepository userRepository;
    @InjectMocks private AuthServiceImpl authService;

    @Test
    void registerCandidate_shouldThrowConflictWhenEmailAlreadyExists() {
        RegisterCandidateRequest request = new RegisterCandidateRequest();
        request.setFullName("Duplicate User");
        request.setEmail("existing@jobbridge.dev");
        request.setPassword("Password@123");

        when(userRepository.existsByEmailIgnoreCase("existing@jobbridge.dev")).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> authService.registerCandidate(request));
    }
}
