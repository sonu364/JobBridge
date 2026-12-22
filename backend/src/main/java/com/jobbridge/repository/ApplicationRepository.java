package com.jobbridge.repository;

import com.jobbridge.entity.Application;
import com.jobbridge.enums.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends JpaRepository<Application, Long> {
    boolean existsByJobIdAndCandidateId(Long jobId, Long candidateId);
    Optional<Application> findByJobIdAndCandidateId(Long jobId, Long candidateId);
    Page<Application> findByCandidateId(Long candidateId, Pageable pageable);
    Page<Application> findByCandidateIdAndStatus(Long candidateId, ApplicationStatus status, Pageable pageable);
    Page<Application> findByJobId(Long jobId, Pageable pageable);
    Page<Application> findByJobIdAndStatus(Long jobId, ApplicationStatus status, Pageable pageable);
    long countByJobId(Long jobId);
    long countByCandidateId(Long candidateId);
    long countByCandidateIdAndStatus(Long candidateId, ApplicationStatus status);
    long countByJobRecruiterId(Long recruiterId);
    long countByJobRecruiterIdAndStatus(Long recruiterId, ApplicationStatus status);
    long countByStatus(ApplicationStatus status);

    @Query("SELECT a FROM Application a WHERE a.job.recruiter.id = :recruiterId " +
           "AND (:jobId IS NULL OR a.job.id = :jobId) " +
           "AND (:status IS NULL OR a.status = :status)")
    Page<Application> findByRecruiterFilters(@Param("recruiterId") Long recruiterId,
                                             @Param("jobId") Long jobId,
                                             @Param("status") ApplicationStatus status,
                                             Pageable pageable);

    @Query("SELECT a.status, COUNT(a) FROM Application a GROUP BY a.status")
    List<Object[]> countApplicationsByStatus();

    @Query("SELECT a.status, COUNT(a) FROM Application a WHERE a.job.recruiter.id = :recruiterId GROUP BY a.status")
    List<Object[]> countRecruiterApplicationsByStatus(@Param("recruiterId") Long recruiterId);
}
