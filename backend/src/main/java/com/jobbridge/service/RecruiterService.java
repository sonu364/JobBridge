package com.jobbridge.service;

import com.jobbridge.dto.request.ProfileRequests.*;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.PageResponse;

public interface RecruiterService {
    RecruiterProfileResponse getProfile(Long userId);
    RecruiterProfileResponse updateProfile(Long userId, UpdateRecruiterProfileRequest request);
    CompanyResponse getCompany(Long userId);
    CompanyResponse updateCompany(Long userId, UpdateCompanyRequest request);
    CompanyResponse getPublicCompanyById(Long companyId);
    PageResponse<CandidateProfileResponse> searchCandidates(String keyword, String location, int page, int size);
    CandidateProfileResponse getCandidateDetails(Long recruiterUserId, Long candidateProfileId);
    RecruiterDashboardResponse getDashboard(Long userId);
}
