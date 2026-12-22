package com.jobbridge.service;

import com.jobbridge.dto.request.RecruitmentRequests.*;
import com.jobbridge.dto.response.ApiResponses.ApplicationResponse;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.enums.ApplicationStatus;

public interface ApplicationService {
    ApplicationResponse applyForJob(Long candidateUserId, ApplyJobRequest request);
    PageResponse<ApplicationResponse> getCandidateApplications(Long candidateUserId, ApplicationStatus status, int page, int size);
    ApplicationResponse getApplicationDetails(Long requesterUserId, Long applicationId);
    ApplicationResponse withdrawApplication(Long candidateUserId, Long applicationId);
    PageResponse<ApplicationResponse> getRecruiterApplications(Long recruiterUserId, Long jobId, ApplicationStatus status, int page, int size);
    ApplicationResponse updateApplicationStatus(Long recruiterUserId, Long applicationId, UpdateApplicationStatusRequest request);
}
