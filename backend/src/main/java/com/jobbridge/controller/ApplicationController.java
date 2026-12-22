package com.jobbridge.controller;

import com.jobbridge.dto.request.RecruitmentRequests.ApplyJobRequest;
import com.jobbridge.dto.request.RecruitmentRequests.UpdateApplicationStatusRequest;
import com.jobbridge.dto.response.ApiResponses.ApplicationResponse;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.enums.ApplicationStatus;
import com.jobbridge.security.SecurityUtils;
import com.jobbridge.service.ApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
@Tag(name = "Applications", description = "Job applications, duplicate prevention, tracking, and recruiter applicant management")
public class ApplicationController {

    private final ApplicationService applicationService;

    @PostMapping
    @PreAuthorize("hasRole('CANDIDATE')")
    @Operation(summary = "Submit a job application (prevents duplicate applications)")
    public ResponseEntity<ApplicationResponse> apply(@Valid @RequestBody ApplyJobRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applicationService.applyForJob(SecurityUtils.getCurrentUserId(), request));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('CANDIDATE')")
    @Operation(summary = "List applications submitted by the authenticated candidate")
    public ResponseEntity<PageResponse<ApplicationResponse>> getMyApplications(
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(applicationService.getCandidateApplications(
                SecurityUtils.getCurrentUserId(), status, page, size));
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "List applicants across the recruiter's job postings")
    public ResponseEntity<PageResponse<ApplicationResponse>> getRecruiterApplications(
            @RequestParam(required = false) Long jobId,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(applicationService.getRecruiterApplications(
                SecurityUtils.getCurrentUserId(), jobId, status, page, size));
    }

    @GetMapping("/{applicationId}")
    @Operation(summary = "Get application details (candidate owner, recruiter owner, or admin)")
    public ResponseEntity<ApplicationResponse> getDetails(@PathVariable Long applicationId) {
        return ResponseEntity.ok(applicationService.getApplicationDetails(SecurityUtils.getCurrentUserId(), applicationId));
    }

    @PatchMapping("/{applicationId}/withdraw")
    @PreAuthorize("hasRole('CANDIDATE')")
    @Operation(summary = "Withdraw a submitted job application")
    public ResponseEntity<ApplicationResponse> withdraw(@PathVariable Long applicationId) {
        return ResponseEntity.ok(applicationService.withdrawApplication(SecurityUtils.getCurrentUserId(), applicationId));
    }

    @PatchMapping("/{applicationId}/status")
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "Update an applicant's status (shortlist, reject, offer, notes)")
    public ResponseEntity<ApplicationResponse> updateStatus(
            @PathVariable Long applicationId,
            @Valid @RequestBody UpdateApplicationStatusRequest request) {
        return ResponseEntity.ok(applicationService.updateApplicationStatus(
                SecurityUtils.getCurrentUserId(), applicationId, request));
    }
}
