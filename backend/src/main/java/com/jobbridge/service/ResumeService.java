package com.jobbridge.service;

import com.jobbridge.dto.response.ApiResponses.ResumeResponse;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface ResumeService {
    ResumeResponse uploadResume(Long candidateUserId, MultipartFile file, boolean setPrimary);
    List<ResumeResponse> getMyResumes(Long candidateUserId);
    ResumeResponse setPrimaryResume(Long candidateUserId, Long resumeId);
    void deleteResume(Long candidateUserId, Long resumeId);
    ResumeDownload downloadResume(Long requesterUserId, Long resumeId);

    record ResumeDownload(Resource resource, String fileName, String contentType) {}
}
