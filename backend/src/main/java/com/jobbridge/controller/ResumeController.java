package com.jobbridge.controller;

import com.jobbridge.dto.response.ApiResponses.ResumeResponse;
import com.jobbridge.security.SecurityUtils;
import com.jobbridge.service.ResumeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/resumes")
@RequiredArgsConstructor
@Tag(name = "Resumes", description = "Secure PDF resume upload, management, and authorized download")
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('CANDIDATE')")
    @Operation(summary = "Upload a PDF resume (max 5 MB)")
    public ResponseEntity<ResumeResponse> uploadResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam(defaultValue = "false") boolean setPrimary) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(resumeService.uploadResume(SecurityUtils.getCurrentUserId(), file, setPrimary));
    }

    @GetMapping
    @PreAuthorize("hasRole('CANDIDATE')")
    @Operation(summary = "List resumes uploaded by the authenticated candidate")
    public ResponseEntity<List<ResumeResponse>> getMyResumes() {
        return ResponseEntity.ok(resumeService.getMyResumes(SecurityUtils.getCurrentUserId()));
    }

    @PatchMapping("/{resumeId}/primary")
    @PreAuthorize("hasRole('CANDIDATE')")
    @Operation(summary = "Mark a resume as the primary default resume")
    public ResponseEntity<ResumeResponse> setPrimary(@PathVariable Long resumeId) {
        return ResponseEntity.ok(resumeService.setPrimaryResume(SecurityUtils.getCurrentUserId(), resumeId));
    }

    @DeleteMapping("/{resumeId}")
    @PreAuthorize("hasRole('CANDIDATE')")
    @Operation(summary = "Delete an uploaded resume")
    public ResponseEntity<Void> deleteResume(@PathVariable Long resumeId) {
        resumeService.deleteResume(SecurityUtils.getCurrentUserId(), resumeId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{resumeId}/download")
    @Operation(summary = "Download a resume PDF (owner, authorized recruiter, or admin only)")
    public ResponseEntity<Resource> downloadResume(@PathVariable Long resumeId) {
        ResumeService.ResumeDownload download = resumeService.downloadResume(SecurityUtils.getCurrentUserId(), resumeId);
        String safeFileName = download.fileName().replaceAll("[^a-zA-Z0-9._-]", "_");
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(download.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + safeFileName + "\"")
                .body(download.resource());
    }
}
