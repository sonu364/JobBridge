package com.jobbridge.repository;

import com.jobbridge.entity.ReportedJob;
import com.jobbridge.enums.ReportStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReportedJobRepository extends JpaRepository<ReportedJob, Long> {
    Page<ReportedJob> findByStatusOrderByCreatedAtDesc(ReportStatus status, Pageable pageable);
    Page<ReportedJob> findAllByOrderByCreatedAtDesc(Pageable pageable);
    long countByStatus(ReportStatus status);
    boolean existsByJobIdAndReportedByIdAndStatus(Long jobId, Long reportedById, ReportStatus status);
}
