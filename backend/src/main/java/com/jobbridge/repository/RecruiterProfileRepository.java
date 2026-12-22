package com.jobbridge.repository;

import com.jobbridge.entity.RecruiterProfile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RecruiterProfileRepository extends JpaRepository<RecruiterProfile, Long> {
    Optional<RecruiterProfile> findByUserId(Long userId);
    Optional<RecruiterProfile> findByUserEmailIgnoreCase(String email);
    Page<RecruiterProfile> findByApproved(boolean approved, Pageable pageable);
    long countByApproved(boolean approved);
}
