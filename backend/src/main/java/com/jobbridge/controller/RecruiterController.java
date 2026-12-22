package com.jobbridge.controller;

import com.jobbridge.dto.request.ProfileRequests.UpdateCompanyRequest;
import com.jobbridge.dto.request.ProfileRequests.UpdateRecruiterProfileRequest;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.enums.JobStatus;
import com.jobbridge.security.SecurityUtils;
import com.jobbridge.service.JobService;
import com.jobbridge.service.RecruiterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/recruiters")
@PreAuthorize("hasRole('RECRUITER')")
@RequiredArgsConstructor
@Tag(name = "Recruiters", description = "Recruiter profile, company profile, candidate search, and recruitment analytics")
public class RecruiterController {

    private final RecruiterService recruiterService;
    private final JobService jobService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get recruiter dashboard metrics and analytics")
    public ResponseEntity<RecruiterDashboardResponse> getDashboard() {
        return ResponseEntity.ok(recruiterService.getDashboard(SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/profile")
    @Operation(summary = "Get recruiter profile")
    public ResponseEntity<RecruiterProfileResponse> getProfile() {
        return ResponseEntity.ok(recruiterService.getProfile(SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update recruiter profile")
    public ResponseEntity<RecruiterProfileResponse> updateProfile(@Valid @RequestBody UpdateRecruiterProfileRequest request) {
        return ResponseEntity.ok(recruiterService.updateProfile(SecurityUtils.getCurrentUserId(), request));
    }

    @GetMapping("/company")
    @Operation(summary = "Get recruiter's company profile")
    public ResponseEntity<CompanyResponse> getCompany() {
        return ResponseEntity.ok(recruiterService.getCompany(SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/company")
    @Operation(summary = "Create or update company profile")
    public ResponseEntity<CompanyResponse> updateCompany(@Valid @RequestBody UpdateCompanyRequest request) {
        return ResponseEntity.ok(recruiterService.updateCompany(SecurityUtils.getCurrentUserId(), request));
    }

    @GetMapping("/jobs")
    @Operation(summary = "List jobs posted by the authenticated recruiter")
    public ResponseEntity<PageResponse<JobResponse>> getMyJobs(
            @RequestParam(required = false) JobStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(jobService.getRecruiterJobs(SecurityUtils.getCurrentUserId(), status, page, size));
    }

    @GetMapping("/candidates")
    @Operation(summary = "Search candidates by keyword/skill and location")
    public ResponseEntity<PageResponse<CandidateProfileResponse>> searchCandidates(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(recruiterService.searchCandidates(keyword, location, page, size));
    }

    @GetMapping("/candidates/{candidateProfileId}")
    @Operation(summary = "Get full candidate details")
    public ResponseEntity<CandidateProfileResponse> getCandidateDetails(@PathVariable Long candidateProfileId) {
        return ResponseEntity.ok(recruiterService.getCandidateDetails(SecurityUtils.getCurrentUserId(), candidateProfileId));
    }
}
