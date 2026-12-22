package com.jobbridge.service;

import com.jobbridge.dto.request.RecruitmentRequests.*;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.AuthResponses.UserResponse;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.enums.*;

public interface AdminService {
    AdminDashboardResponse getDashboard();
    PageResponse<UserResponse> getUsers(Role role, AccountStatus status, String search, int page, int size);
    UserResponse updateUserStatus(Long adminUserId, Long targetUserId, AccountStatus status);
    PageResponse<RecruiterProfileResponse> getRecruiters(Boolean approved, int page, int size);
    RecruiterProfileResponse approveRecruiter(Long recruiterProfileId);
    PageResponse<JobResponse> getAllJobs(String keyword, JobStatus status, int page, int size);
    JobResponse updateJobStatus(Long jobId, JobStatus status);
    void deleteJob(Long jobId);
    PageResponse<ReportedJobResponse> getReportedJobs(ReportStatus status, int page, int size);
    ReportedJobResponse resolveReport(Long reportId, ResolveReportRequest request);
}
