package com.jobbridge.repository;

import com.jobbridge.entity.Interview;
import com.jobbridge.enums.InterviewStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InterviewRepository extends JpaRepository<Interview, Long> {
    List<Interview> findByApplicationIdOrderByScheduledAtDesc(Long applicationId);
    Page<Interview> findByApplicationCandidateIdOrderByScheduledAtAsc(Long candidateId, Pageable pageable);
    Page<Interview> findByApplicationJobRecruiterIdOrderByScheduledAtAsc(Long recruiterId, Pageable pageable);
    long countByApplicationCandidateIdAndStatus(Long candidateId, InterviewStatus status);
    long countByApplicationJobRecruiterIdAndStatus(Long recruiterId, InterviewStatus status);
}
