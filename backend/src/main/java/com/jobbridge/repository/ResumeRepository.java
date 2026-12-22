package com.jobbridge.repository;

import com.jobbridge.entity.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByCandidateIdOrderByUploadedAtDesc(Long candidateId);
    Optional<Resume> findByCandidateIdAndPrimaryTrue(Long candidateId);
    long countByCandidateId(Long candidateId);
}
