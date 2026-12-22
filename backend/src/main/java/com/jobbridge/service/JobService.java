package com.jobbridge.service;

import com.jobbridge.dto.request.RecruitmentRequests.*;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.enums.ExperienceLevel;
import com.jobbridge.enums.JobStatus;
import com.jobbridge.enums.JobType;

import java.math.BigDecimal;
import java.util.List;

public interface JobService {
    PageResponse<JobResponse> searchJobs(String keyword, String location, JobType jobType,
                                         ExperienceLevel experienceLevel, Boolean remoteOnly,
                                         BigDecimal minSalary, int page, int size,
                                         String sortBy, String sortDir, Long viewerUserId);
    JobResponse getJobById(Long jobId, Long viewerUserId, boolean incrementView);
    JobResponse createJob(Long recruiterUserId, JobRequest request);
    JobResponse updateJob(Long recruiterUserId, Long jobId, JobRequest request);
    void deleteJob(Long recruiterUserId, Long jobId);
    PageResponse<JobResponse> getRecruiterJobs(Long recruiterUserId, JobStatus status, int page, int size);
    void reportJob(Long userId, Long jobId, ReportJobRequest request);
    List<SkillResponse> getAllSkills(String query);
    PublicStatsResponse getPublicStats();
}
