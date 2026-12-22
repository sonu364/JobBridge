package com.jobbridge.service.impl;

import com.jobbridge.dto.request.RecruitmentRequests.ApplyJobRequest;
import com.jobbridge.dto.request.RecruitmentRequests.UpdateApplicationStatusRequest;
import com.jobbridge.dto.response.ApiResponses.ApplicationResponse;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.entity.*;
import com.jobbridge.enums.*;
import com.jobbridge.exception.*;
import com.jobbridge.mapper.EntityMapper;
import com.jobbridge.repository.*;
import com.jobbridge.service.ApplicationService;
import com.jobbridge.service.NotificationService;
import com.jobbridge.util.SkillMatcherUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ApplicationServiceImpl implements ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final EntityMapper mapper;

    @Override
    @Transactional
    public ApplicationResponse applyForJob(Long candidateUserId, ApplyJobRequest request) {
        CandidateProfile candidate = candidateProfileRepository.findByUserId(candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));
        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job not found."));

        if (job.getStatus() != JobStatus.ACTIVE) {
            throw new BadRequestException("This job is no longer accepting applications.");
        }

        // Application-level duplicate check (backed by UNIQUE constraint uk_application_job_candidate in DB)
        if (applicationRepository.existsByJobIdAndCandidateId(job.getId(), candidate.getId())) {
            throw new DuplicateResourceException("You have already applied for this job.");
        }

        Resume resume = null;
        if (request.getResumeId() != null) {
            resume = resumeRepository.findById(request.getResumeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Selected resume not found."));
            if (!resume.getCandidate().getId().equals(candidate.getId())) {
                throw new ForbiddenException("You can only attach your own resume.");
            }
        } else {
            resume = resumeRepository.findByCandidateIdAndPrimaryTrue(candidate.getId()).orElse(null);
        }

        SkillMatcherUtil.SkillMatchResult match = SkillMatcherUtil.calculateMatch(candidate.getSkills(), job.getJobSkills());

        Application application = Application.builder()
                .job(job)
                .candidate(candidate)
                .resume(resume)
                .coverLetter(request.getCoverLetter())
                .status(ApplicationStatus.APPLIED)
                .matchScore(match.matchScore())
                .build();
        application = applicationRepository.save(application);

        // Notify the recruiter who posted the job
        notificationService.createNotification(
                job.getRecruiter().getUser(),
                NotificationType.NEW_APPLICATION,
                "New Application Received",
                candidate.getUser().getFullName() + " applied for " + job.getTitle() + " (" + match.matchScore() + "% skill match).",
                "/recruiter/applicants?jobId=" + job.getId()
        );

        return mapper.toApplicationResponse(application, match);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ApplicationResponse> getCandidateApplications(Long candidateUserId, ApplicationStatus status, int page, int size) {
        CandidateProfile candidate = candidateProfileRepository.findByUserId(candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "appliedAt"));

        Page<Application> apps = status != null
                ? applicationRepository.findByCandidateIdAndStatus(candidate.getId(), status, pageable)
                : applicationRepository.findByCandidateId(candidate.getId(), pageable);

        return PageResponse.from(apps.map(app -> mapper.toApplicationResponse(
                app, SkillMatcherUtil.calculateMatch(app.getCandidate().getSkills(), app.getJob().getJobSkills()))));
    }

    @Override
    @Transactional(readOnly = true)
    public ApplicationResponse getApplicationDetails(Long requesterUserId, Long applicationId) {
        User requester = userRepository.findById(requesterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));

        boolean isCandidateOwner = app.getCandidate().getUser().getId().equals(requesterUserId);
        boolean isRecruiterOwner = app.getJob().getRecruiter().getUser().getId().equals(requesterUserId);
        boolean isAdmin = requester.getRole() == Role.ADMIN;

        if (!isCandidateOwner && !isRecruiterOwner && !isAdmin) {
            throw new ForbiddenException("You do not have permission to view this application.");
        }

        SkillMatcherUtil.SkillMatchResult match = SkillMatcherUtil.calculateMatch(
                app.getCandidate().getSkills(), app.getJob().getJobSkills());
        return mapper.toApplicationResponse(app, match);
    }

    @Override
    @Transactional
    public ApplicationResponse withdrawApplication(Long candidateUserId, Long applicationId) {
        CandidateProfile candidate = candidateProfileRepository.findByUserId(candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));

        if (!app.getCandidate().getId().equals(candidate.getId())) {
            throw new ForbiddenException("You can only withdraw your own applications.");
        }
        if (app.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("This application has already been withdrawn.");
        }
        if (app.getStatus() == ApplicationStatus.OFFERED || app.getStatus() == ApplicationStatus.REJECTED) {
            throw new BadRequestException("You cannot withdraw an application that is already " + app.getStatus().name().toLowerCase() + ".");
        }

        app.setStatus(ApplicationStatus.WITHDRAWN);
        app = applicationRepository.save(app);

        notificationService.createNotification(
                app.getJob().getRecruiter().getUser(),
                NotificationType.APPLICATION_UPDATE,
                "Application Withdrawn",
                candidate.getUser().getFullName() + " withdrew their application for " + app.getJob().getTitle() + ".",
                "/recruiter/applicants?jobId=" + app.getJob().getId()
        );

        SkillMatcherUtil.SkillMatchResult match = SkillMatcherUtil.calculateMatch(
                app.getCandidate().getSkills(), app.getJob().getJobSkills());
        return mapper.toApplicationResponse(app, match);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ApplicationResponse> getRecruiterApplications(Long recruiterUserId, Long jobId, ApplicationStatus status, int page, int size) {
        RecruiterProfile recruiter = recruiterProfileRepository.findByUserId(recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));

        if (jobId != null) {
            Job job = jobRepository.findById(jobId)
                    .orElseThrow(() -> new ResourceNotFoundException("Job not found."));
            if (!job.getRecruiter().getId().equals(recruiter.getId())) {
                throw new ForbiddenException("You can only view applicants for your own jobs.");
            }
        }

        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "appliedAt"));
        Page<Application> apps = applicationRepository.findByRecruiterFilters(recruiter.getId(), jobId, status, pageable);

        return PageResponse.from(apps.map(app -> mapper.toApplicationResponse(
                app, SkillMatcherUtil.calculateMatch(app.getCandidate().getSkills(), app.getJob().getJobSkills()))));
    }

    @Override
    @Transactional
    public ApplicationResponse updateApplicationStatus(Long recruiterUserId, Long applicationId, UpdateApplicationStatusRequest request) {
        RecruiterProfile recruiter = recruiterProfileRepository.findByUserId(recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));

        if (!app.getJob().getRecruiter().getId().equals(recruiter.getId())) {
            throw new ForbiddenException("You can only manage applications for your own job postings.");
        }
        if (app.getStatus() == ApplicationStatus.WITHDRAWN) {
            throw new BadRequestException("Cannot change status of a withdrawn application.");
        }

        app.setStatus(request.getStatus());
        if (request.getRecruiterNotes() != null) {
            app.setRecruiterNotes(request.getRecruiterNotes());
        }
        app = applicationRepository.save(app);

        String readableStatus = request.getStatus().name().replace('_', ' ');
        notificationService.createNotification(
                app.getCandidate().getUser(),
                NotificationType.APPLICATION_UPDATE,
                "Application Status Updated",
                "Your application for " + app.getJob().getTitle() + " at " + app.getJob().getCompany().getName()
                        + " is now " + readableStatus + ".",
                "/candidate/applications/" + app.getId()
        );

        SkillMatcherUtil.SkillMatchResult match = SkillMatcherUtil.calculateMatch(
                app.getCandidate().getSkills(), app.getJob().getJobSkills());
        return mapper.toApplicationResponse(app, match);
    }
}
