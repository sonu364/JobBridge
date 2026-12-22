package com.jobbridge.repository;

import com.jobbridge.entity.Job;
import com.jobbridge.enums.ExperienceLevel;
import com.jobbridge.enums.JobStatus;
import com.jobbridge.enums.JobType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {
    Page<Job> findByRecruiterId(Long recruiterId, Pageable pageable);
    Page<Job> findByRecruiterIdAndStatus(Long recruiterId, JobStatus status, Pageable pageable);
    List<Job> findByRecruiterId(Long recruiterId);
    List<Job> findByStatus(JobStatus status);
    long countByStatus(JobStatus status);
    long countByRecruiterId(Long recruiterId);
    long countByRecruiterIdAndStatus(Long recruiterId, JobStatus status);

    @Query("SELECT DISTINCT j FROM Job j " +
           "LEFT JOIN j.company c " +
           "LEFT JOIN j.jobSkills js " +
           "LEFT JOIN js.skill s " +
           "WHERE (:status IS NULL OR j.status = :status) " +
           "AND (:keyword IS NULL OR " +
           "  LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "  LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "  LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "  LOWER(COALESCE(s.name, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "AND (:location IS NULL OR LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%'))) " +
           "AND (:jobType IS NULL OR j.jobType = :jobType) " +
           "AND (:experienceLevel IS NULL OR j.experienceLevel = :experienceLevel) " +
           "AND (:remoteOnly IS NULL OR :remoteOnly = false OR j.remoteAllowed = true) " +
           "AND (:minSalary IS NULL OR (j.salaryMax IS NOT NULL AND j.salaryMax >= :minSalary) OR (j.salaryMin IS NOT NULL AND j.salaryMin >= :minSalary))")
    Page<Job> searchJobs(@Param("status") JobStatus status,
                         @Param("keyword") String keyword,
                         @Param("location") String location,
                         @Param("jobType") JobType jobType,
                         @Param("experienceLevel") ExperienceLevel experienceLevel,
                         @Param("remoteOnly") Boolean remoteOnly,
                         @Param("minSalary") BigDecimal minSalary,
                         Pageable pageable);

    @Query("SELECT j.jobType, COUNT(j) FROM Job j GROUP BY j.jobType")
    List<Object[]> countJobsByType();
}
