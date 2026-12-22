package com.jobbridge.controller;

import com.jobbridge.dto.request.ProfileRequests.AddCandidateSkillRequest;
import com.jobbridge.dto.request.ProfileRequests.UpdateCandidateProfileRequest;
import com.jobbridge.dto.response.ApiResponses.*;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.security.SecurityUtils;
import com.jobbridge.service.CandidateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/candidates")
@PreAuthorize("hasRole('CANDIDATE')")
@RequiredArgsConstructor
@Tag(name = "Candidates", description = "Candidate profile, skills, saved jobs, recommendations, and dashboard")
public class CandidateController {

    private final CandidateService candidateService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get candidate dashboard metrics and summaries")
    public ResponseEntity<CandidateDashboardResponse> getDashboard() {
        return ResponseEntity.ok(candidateService.getDashboard(SecurityUtils.getCurrentUserId()));
    }

    @GetMapping("/profile")
    @Operation(summary = "Get candidate profile details")
    public ResponseEntity<CandidateProfileResponse> getProfile() {
        return ResponseEntity.ok(candidateService.getProfile(SecurityUtils.getCurrentUserId()));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update candidate profile details")
    public ResponseEntity<CandidateProfileResponse> updateProfile(@Valid @RequestBody UpdateCandidateProfileRequest request) {
        return ResponseEntity.ok(candidateService.updateProfile(SecurityUtils.getCurrentUserId(), request));
    }

    @PostMapping("/skills")
    @Operation(summary = "Add or update a technical skill on the candidate profile")
    public ResponseEntity<List<SkillResponse>> addSkill(@Valid @RequestBody AddCandidateSkillRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(candidateService.addSkill(SecurityUtils.getCurrentUserId(), request));
    }

    @DeleteMapping("/skills/{skillId}")
    @Operation(summary = "Remove a skill from the candidate profile")
    public ResponseEntity<Void> removeSkill(@PathVariable Long skillId) {
        candidateService.removeSkill(SecurityUtils.getCurrentUserId(), skillId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/saved-jobs")
    @Operation(summary = "List jobs saved by the candidate")
    public ResponseEntity<PageResponse<SavedJobResponse>> getSavedJobs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(candidateService.getSavedJobs(SecurityUtils.getCurrentUserId(), page, size));
    }

    @PostMapping("/saved-jobs/{jobId}")
    @Operation(summary = "Save a job for later")
    public ResponseEntity<Void> saveJob(@PathVariable Long jobId) {
        candidateService.saveJob(SecurityUtils.getCurrentUserId(), jobId);
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @DeleteMapping("/saved-jobs/{jobId}")
    @Operation(summary = "Remove a saved job")
    public ResponseEntity<Void> unsaveJob(@PathVariable Long jobId) {
        candidateService.unsaveJob(SecurityUtils.getCurrentUserId(), jobId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/recommended-jobs")
    @Operation(summary = "Get active jobs ranked by skill match score")
    public ResponseEntity<List<JobResponse>> getRecommendedJobs() {
        return ResponseEntity.ok(candidateService.getRecommendedJobs(SecurityUtils.getCurrentUserId()));
    }
}
