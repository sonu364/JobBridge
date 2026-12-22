package com.jobbridge.service;

import com.jobbridge.dto.request.ProfileRequests.*;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.PageResponse;

import java.util.List;

public interface CandidateService {
    CandidateProfileResponse getProfile(Long userId);
    CandidateProfileResponse updateProfile(Long userId, UpdateCandidateProfileRequest request);
    List<SkillResponse> addSkill(Long userId, AddCandidateSkillRequest request);
    void removeSkill(Long userId, Long skillId);
    PageResponse<SavedJobResponse> getSavedJobs(Long userId, int page, int size);
    void saveJob(Long userId, Long jobId);
    void unsaveJob(Long userId, Long jobId);
    List<JobResponse> getRecommendedJobs(Long userId);
    CandidateDashboardResponse getDashboard(Long userId);
}
