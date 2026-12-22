package com.jobbridge.controller;

import com.jobbridge.dto.request.RecruitmentRequests.JobRequest;
import com.jobbridge.dto.request.RecruitmentRequests.ReportJobRequest;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.AuthResponses.MessageResponse;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.enums.ExperienceLevel;
import com.jobbridge.enums.JobType;
import com.jobbridge.security.SecurityUtils;
import com.jobbridge.service.JobService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
@Tag(name = "Jobs", description = "Public job search/filtering and recruiter job management")
public class JobController {

    private final JobService jobService;

    @GetMapping
    @Operation(summary = "Search, filter, sort, and paginate active job postings")
    public ResponseEntity<PageResponse<JobResponse>> searchJobs(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) JobType jobType,
            @RequestParam(required = false) ExperienceLevel experienceLevel,
            @RequestParam(required = false) Boolean remoteOnly,
            @RequestParam(required = false) BigDecimal minSalary,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        Long viewerId = SecurityUtils.isAuthenticated() ? SecurityUtils.getCurrentUserId() : null;
        return ResponseEntity.ok(jobService.searchJobs(
                keyword, location, jobType, experienceLevel, remoteOnly, minSalary, page, size, sortBy, sortDir, viewerId));
    }

    @GetMapping("/skills")
    @Operation(summary = "List available skills for filters and forms")
    public ResponseEntity<List<SkillResponse>> getSkills(@RequestParam(required = false) String query) {
        return ResponseEntity.ok(jobService.getAllSkills(query));
    }

    @GetMapping("/stats/public")
    @Operation(summary = "Get public platform statistics for the landing page")
    public ResponseEntity<PublicStatsResponse> getPublicStats() {
        return ResponseEntity.ok(jobService.getPublicStats());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get job details by ID")
    public ResponseEntity<JobResponse> getJobById(
            @PathVariable Long id,
            @RequestParam(defaultValue = "true") boolean trackView) {
        Long viewerId = SecurityUtils.isAuthenticated() ? SecurityUtils.getCurrentUserId() : null;
        return ResponseEntity.ok(jobService.getJobById(id, viewerId, trackView));
    }

    @PostMapping
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "Create a new job posting (approved recruiters only)")
    public ResponseEntity<JobResponse> createJob(@Valid @RequestBody JobRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(jobService.createJob(SecurityUtils.getCurrentUserId(), request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "Update an existing job posting owned by the recruiter")
    public ResponseEntity<JobResponse> updateJob(@PathVariable Long id, @Valid @RequestBody JobRequest request) {
        return ResponseEntity.ok(jobService.updateJob(SecurityUtils.getCurrentUserId(), id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "Delete a job posting owned by the recruiter")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id) {
        jobService.deleteJob(SecurityUtils.getCurrentUserId(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/report")
    @Operation(summary = "Report a suspicious or misleading job posting")
    public ResponseEntity<MessageResponse> reportJob(@PathVariable Long id, @Valid @RequestBody ReportJobRequest request) {
        jobService.reportJob(SecurityUtils.getCurrentUserId(), id, request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new MessageResponse("Thank you for reporting this job. Our moderation team will review it shortly."));
    }
}
