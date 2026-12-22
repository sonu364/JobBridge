package com.jobbridge.repository;

import com.jobbridge.entity.SavedJob;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {
    boolean existsByCandidateIdAndJobId(Long candidateId, Long jobId);
    Optional<SavedJob> findByCandidateIdAndJobId(Long candidateId, Long jobId);
    Page<SavedJob> findByCandidateIdOrderBySavedAtDesc(Long candidateId, Pageable pageable);
    long countByCandidateId(Long candidateId);
    void deleteByCandidateIdAndJobId(Long candidateId, Long jobId);
}
