package com.jobbridge.controller;

import com.jobbridge.dto.request.RecruitmentRequests.ScheduleInterviewRequest;
import com.jobbridge.dto.request.RecruitmentRequests.UpdateInterviewRequest;
import com.jobbridge.dto.response.ApiResponses.InterviewResponse;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.security.SecurityUtils;
import com.jobbridge.service.InterviewService;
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
@RequestMapping("/api/interviews")
@RequiredArgsConstructor
@Tag(name = "Interviews", description = "Interview scheduling, rescheduling, cancellation, and feedback")
public class InterviewController {

    private final InterviewService interviewService;

    @PostMapping
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "Schedule an interview for an application")
    public ResponseEntity<InterviewResponse> schedule(@Valid @RequestBody ScheduleInterviewRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(interviewService.scheduleInterview(SecurityUtils.getCurrentUserId(), request));
    }

    @PutMapping("/{interviewId}")
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "Update, reschedule, or add feedback to an interview")
    public ResponseEntity<InterviewResponse> update(
            @PathVariable Long interviewId,
            @Valid @RequestBody UpdateInterviewRequest request) {
        return ResponseEntity.ok(interviewService.updateInterview(SecurityUtils.getCurrentUserId(), interviewId, request));
    }

    @DeleteMapping("/{interviewId}")
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "Cancel a scheduled interview")
    public ResponseEntity<Void> cancel(@PathVariable Long interviewId) {
        interviewService.cancelInterview(SecurityUtils.getCurrentUserId(), interviewId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/candidate")
    @PreAuthorize("hasRole('CANDIDATE')")
    @Operation(summary = "List interviews scheduled for the candidate")
    public ResponseEntity<PageResponse<InterviewResponse>> getCandidateInterviews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(interviewService.getCandidateInterviews(SecurityUtils.getCurrentUserId(), page, size));
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    @Operation(summary = "List interviews scheduled by the recruiter")
    public ResponseEntity<PageResponse<InterviewResponse>> getRecruiterInterviews(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(interviewService.getRecruiterInterviews(SecurityUtils.getCurrentUserId(), page, size));
    }

    @GetMapping("/application/{applicationId}")
    @Operation(summary = "List interviews associated with a specific application")
    public ResponseEntity<List<InterviewResponse>> getByApplication(@PathVariable Long applicationId) {
        return ResponseEntity.ok(interviewService.getInterviewsForApplication(SecurityUtils.getCurrentUserId(), applicationId));
    }
}
