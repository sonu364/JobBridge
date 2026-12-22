package com.jobbridge.controller;

import com.jobbridge.dto.request.RecruitmentRequests.*;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.AuthResponses.UserResponse;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.enums.*;
import com.jobbridge.security.SecurityUtils;
import com.jobbridge.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Platform administration, recruiter approvals, user/job management, and analytics")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get platform-wide analytics and dashboard metrics")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboard());
    }

    @GetMapping("/users")
    @Operation(summary = "List and filter users")
    public ResponseEntity<PageResponse<UserResponse>> getUsers(
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) AccountStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getUsers(role, status, search, page, size));
    }

    @PatchMapping("/users/{userId}/status")
    @Operation(summary = "Activate or suspend a user account")
    public ResponseEntity<UserResponse> updateUserStatus(
            @PathVariable Long userId,
            @Valid @RequestBody UpdateAccountStatusRequest request) {
        return ResponseEntity.ok(adminService.updateUserStatus(
                SecurityUtils.getCurrentUserId(), userId, request.getStatus()));
    }

    @GetMapping("/recruiters")
    @Operation(summary = "List recruiters filtered by approval status")
    public ResponseEntity<PageResponse<RecruiterProfileResponse>> getRecruiters(
            @RequestParam(required = false) Boolean approved,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getRecruiters(approved, page, size));
    }

    @PatchMapping("/recruiters/{recruiterProfileId}/approve")
    @Operation(summary = "Approve a pending recruiter account")
    public ResponseEntity<RecruiterProfileResponse> approveRecruiter(@PathVariable Long recruiterProfileId) {
        return ResponseEntity.ok(adminService.approveRecruiter(recruiterProfileId));
    }

    @GetMapping("/jobs")
    @Operation(summary = "List all job postings for moderation")
    public ResponseEntity<PageResponse<JobResponse>> getAllJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) JobStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getAllJobs(keyword, status, page, size));
    }

    @PatchMapping("/jobs/{jobId}/status")
    @Operation(summary = "Update a job posting's status")
    public ResponseEntity<JobResponse> updateJobStatus(
            @PathVariable Long jobId,
            @Valid @RequestBody UpdateJobStatusRequest request) {
        return ResponseEntity.ok(adminService.updateJobStatus(jobId, request.getStatus()));
    }

    @DeleteMapping("/jobs/{jobId}")
    @Operation(summary = "Delete a job posting")
    public ResponseEntity<Void> deleteJob(@PathVariable Long jobId) {
        adminService.deleteJob(jobId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports")
    @Operation(summary = "List reported job submissions")
    public ResponseEntity<PageResponse<ReportedJobResponse>> getReports(
            @RequestParam(required = false) ReportStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(adminService.getReportedJobs(status, page, size));
    }

    @PatchMapping("/reports/{reportId}")
    @Operation(summary = "Review and resolve a reported job")
    public ResponseEntity<ReportedJobResponse> resolveReport(
            @PathVariable Long reportId,
            @Valid @RequestBody ResolveReportRequest request) {
        return ResponseEntity.ok(adminService.resolveReport(reportId, request));
    }
}
