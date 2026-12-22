package com.jobbridge.service.impl;

import com.jobbridge.dto.response.ApiResponses.ResumeResponse;
import com.jobbridge.entity.CandidateProfile;
import com.jobbridge.entity.RecruiterProfile;
import com.jobbridge.entity.Resume;
import com.jobbridge.entity.User;
import com.jobbridge.enums.Role;
import com.jobbridge.exception.ForbiddenException;
import com.jobbridge.exception.ResourceNotFoundException;
import com.jobbridge.mapper.EntityMapper;
import com.jobbridge.repository.ApplicationRepository;
import com.jobbridge.repository.CandidateProfileRepository;
import com.jobbridge.repository.RecruiterProfileRepository;
import com.jobbridge.repository.ResumeRepository;
import com.jobbridge.repository.UserRepository;
import com.jobbridge.service.ResumeService;
import com.jobbridge.util.FileStorageUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ResumeServiceImpl implements ResumeService {

    private final ResumeRepository resumeRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final FileStorageUtil fileStorageUtil;
    private final EntityMapper mapper;

    @Override
    @Transactional
    public ResumeResponse uploadResume(Long candidateUserId, MultipartFile file, boolean setPrimary) {
        CandidateProfile candidate = candidateProfileRepository.findByUserId(candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));

        FileStorageUtil.StoredFile stored = fileStorageUtil.storePdfResume(file);

        boolean hasExisting = resumeRepository.countByCandidateId(candidate.getId()) > 0;
        boolean makePrimary = setPrimary || !hasExisting;

        if (makePrimary) {
            resumeRepository.findByCandidateIdAndPrimaryTrue(candidate.getId()).ifPresent(existing -> {
                existing.setPrimary(false);
                resumeRepository.save(existing);
            });
        }

        Resume resume = Resume.builder()
                .candidate(candidate)
                .originalFileName(stored.originalFileName())
                .storedFileName(stored.storedFileName())
                .filePath(stored.filePath())
                .contentType(stored.contentType())
                .fileSize(stored.fileSize())
                .primary(makePrimary)
                .build();

        return mapper.toResumeResponse(resumeRepository.save(resume));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ResumeResponse> getMyResumes(Long candidateUserId) {
        CandidateProfile candidate = candidateProfileRepository.findByUserId(candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));
        return resumeRepository.findByCandidateIdOrderByUploadedAtDesc(candidate.getId())
                .stream()
                .map(mapper::toResumeResponse)
                .toList();
    }

    @Override
    @Transactional
    public ResumeResponse setPrimaryResume(Long candidateUserId, Long resumeId) {
        CandidateProfile candidate = candidateProfileRepository.findByUserId(candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found."));

        if (!resume.getCandidate().getId().equals(candidate.getId())) {
            throw new ForbiddenException("You can only manage your own resumes.");
        }

        resumeRepository.findByCandidateIdAndPrimaryTrue(candidate.getId()).ifPresent(existing -> {
            existing.setPrimary(false);
            resumeRepository.save(existing);
        });
        resume.setPrimary(true);
        return mapper.toResumeResponse(resumeRepository.save(resume));
    }

    @Override
    @Transactional
    public void deleteResume(Long candidateUserId, Long resumeId) {
        CandidateProfile candidate = candidateProfileRepository.findByUserId(candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found."));

        if (!resume.getCandidate().getId().equals(candidate.getId())) {
            throw new ForbiddenException("You can only delete your own resumes.");
        }

        boolean wasPrimary = resume.isPrimary();
        String storedFileName = resume.getStoredFileName();
        resumeRepository.delete(resume);
        fileStorageUtil.deleteQuietly(storedFileName);

        if (wasPrimary) {
            resumeRepository.findByCandidateIdOrderByUploadedAtDesc(candidate.getId()).stream()
                    .findFirst()
                    .ifPresent(next -> {
                        next.setPrimary(true);
                        resumeRepository.save(next);
                    });
        }
    }

    @Override
    @Transactional(readOnly = true)
    public ResumeDownload downloadResume(Long requesterUserId, Long resumeId) {
        User requester = userRepository.findById(requesterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found."));

        boolean authorized = false;
        if (requester.getRole() == Role.ADMIN) {
            authorized = true;
        } else if (requester.getRole() == Role.CANDIDATE) {
            authorized = resume.getCandidate().getUser().getId().equals(requesterUserId);
        } else if (requester.getRole() == Role.RECRUITER) {
            RecruiterProfile recruiter = recruiterProfileRepository.findByUserId(requesterUserId).orElse(null);
            if (recruiter != null && recruiter.isApproved()) {
                // Recruiters can download resumes of candidates who applied to their jobs or are open to work
                boolean appliedToRecruiter = applicationRepository
                        .findByRecruiterFilters(recruiter.getId(), null, null,
                                org.springframework.data.domain.PageRequest.of(0, 200))
                        .stream()
                        .anyMatch(a -> a.getCandidate().getId().equals(resume.getCandidate().getId()));
                authorized = appliedToRecruiter || resume.getCandidate().isOpenToWork();
            }
        }

        if (!authorized) {
            throw new ForbiddenException("You are not authorized to download this resume.");
        }

        Resource resource = fileStorageUtil.loadAsResource(resume.getStoredFileName());
        return new ResumeDownload(resource, resume.getOriginalFileName(), resume.getContentType());
    }
}
