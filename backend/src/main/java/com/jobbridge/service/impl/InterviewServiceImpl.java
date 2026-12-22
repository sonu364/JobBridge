package com.jobbridge.service.impl;

import com.jobbridge.dto.request.RecruitmentRequests.ScheduleInterviewRequest;
import com.jobbridge.dto.request.RecruitmentRequests.UpdateInterviewRequest;
import com.jobbridge.dto.response.ApiResponses.InterviewResponse;
import com.jobbridge.dto.response.PageResponse;
import com.jobbridge.entity.*;
import com.jobbridge.enums.*;
import com.jobbridge.exception.BadRequestException;
import com.jobbridge.exception.ForbiddenException;
import com.jobbridge.exception.ResourceNotFoundException;
import com.jobbridge.mapper.EntityMapper;
import com.jobbridge.repository.*;
import com.jobbridge.service.InterviewService;
import com.jobbridge.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@RequiredArgsConstructor
public class InterviewServiceImpl implements InterviewService {

    private static final DateTimeFormatter DISPLAY_FMT = DateTimeFormatter.ofPattern("MMM dd, yyyy 'at' hh:mm a");

    private final InterviewRepository interviewRepository;
    private final ApplicationRepository applicationRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final EntityMapper mapper;

    @Override
    @Transactional
    public InterviewResponse scheduleInterview(Long recruiterUserId, ScheduleInterviewRequest request) {
        RecruiterProfile recruiter = recruiterProfileRepository.findByUserId(recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
        Application app = applicationRepository.findById(request.getApplicationId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));

        if (!app.getJob().getRecruiter().getId().equals(recruiter.getId())) {
            throw new ForbiddenException("You can only schedule interviews for your own job postings.");
        }
        if (app.getStatus() == ApplicationStatus.WITHDRAWN || app.getStatus() == ApplicationStatus.REJECTED) {
            throw new BadRequestException("Cannot schedule an interview for a withdrawn or rejected application.");
        }
        if (request.getScheduledAt().isBefore(LocalDateTime.now().minusMinutes(5))) {
            throw new BadRequestException("Interview date and time must be in the future.");
        }

        Interview interview = Interview.builder()
                .application(app)
                .scheduledBy(recruiter.getUser())
                .scheduledAt(request.getScheduledAt())
                .durationMinutes(request.getDurationMinutes() != null ? request.getDurationMinutes() : 45)
                .mode(request.getMode() != null ? request.getMode() : InterviewMode.ONLINE)
                .meetingLinkOrLocation(request.getMeetingLinkOrLocation())
                .interviewerName(request.getInterviewerName())
                .notes(request.getNotes())
                .status(InterviewStatus.SCHEDULED)
                .build();
        interview = interviewRepository.save(interview);

        app.setStatus(ApplicationStatus.INTERVIEW_SCHEDULED);
        applicationRepository.save(app);

        notificationService.createNotification(
                app.getCandidate().getUser(),
                NotificationType.INTERVIEW_SCHEDULED,
                "Interview Scheduled",
                "Interview for " + app.getJob().getTitle() + " at " + app.getJob().getCompany().getName()
                        + " is scheduled for " + interview.getScheduledAt().format(DISPLAY_FMT) + ".",
                "/candidate/interviews"
        );

        return mapper.toInterviewResponse(interview);
    }

    @Override
    @Transactional
    public InterviewResponse updateInterview(Long recruiterUserId, Long interviewId, UpdateInterviewRequest request) {
        RecruiterProfile recruiter = recruiterProfileRepository.findByUserId(recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
        Interview interview = interviewRepository.findById(interviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found."));

        if (!interview.getApplication().getJob().getRecruiter().getId().equals(recruiter.getId())) {
            throw new ForbiddenException("You can only update interviews you own.");
        }

        if (request.getScheduledAt() != null) {
            interview.setScheduledAt(request.getScheduledAt());
            if (request.getStatus() == null) {
                interview.setStatus(InterviewStatus.RESCHEDULED);
            }
        }
        if (request.getDurationMinutes() != null) interview.setDurationMinutes(request.getDurationMinutes());
        if (request.getMode() != null) interview.setMode(request.getMode());
        if (request.getMeetingLinkOrLocation() != null) interview.setMeetingLinkOrLocation(request.getMeetingLinkOrLocation());
        if (request.getInterviewerName() != null) interview.setInterviewerName(request.getInterviewerName());
        if (request.getNotes() != null) interview.setNotes(request.getNotes());
        if (request.getFeedback() != null) interview.setFeedback(request.getFeedback());
        if (request.getStatus() != null) interview.setStatus(request.getStatus());

        interview = interviewRepository.save(interview);

        notificationService.createNotification(
                interview.getApplication().getCandidate().getUser(),
                NotificationType.INTERVIEW_UPDATED,
                "Interview Updated",
                "Your interview for " + interview.getApplication().getJob().getTitle()
                        + " is now " + interview.getStatus().name() + " (" + interview.getScheduledAt().format(DISPLAY_FMT) + ").",
                "/candidate/interviews"
        );

        return mapper.toInterviewResponse(interview);
    }

    @Override
    @Transactional
    public void cancelInterview(Long recruiterUserId, Long interviewId) {
        UpdateInterviewRequest req = new UpdateInterviewRequest();
        req.setStatus(InterviewStatus.CANCELLED);
        updateInterview(recruiterUserId, interviewId, req);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<InterviewResponse> getCandidateInterviews(Long candidateUserId, int page, int size) {
        CandidateProfile candidate = candidateProfileRepository.findByUserId(candidateUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Candidate profile not found."));
        Page<Interview> interviews = interviewRepository.findByApplicationCandidateIdOrderByScheduledAtAsc(
                candidate.getId(), PageRequest.of(page, size));
        return PageResponse.from(interviews.map(mapper::toInterviewResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<InterviewResponse> getRecruiterInterviews(Long recruiterUserId, int page, int size) {
        RecruiterProfile recruiter = recruiterProfileRepository.findByUserId(recruiterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));
        Page<Interview> interviews = interviewRepository.findByApplicationJobRecruiterIdOrderByScheduledAtAsc(
                recruiter.getId(), PageRequest.of(page, size));
        return PageResponse.from(interviews.map(mapper::toInterviewResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public List<InterviewResponse> getInterviewsForApplication(Long requesterUserId, Long applicationId) {
        User requester = userRepository.findById(requesterUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));

        boolean isCandidateOwner = app.getCandidate().getUser().getId().equals(requesterUserId);
        boolean isRecruiterOwner = app.getJob().getRecruiter().getUser().getId().equals(requesterUserId);
        if (!isCandidateOwner && !isRecruiterOwner && requester.getRole() != Role.ADMIN) {
            throw new ForbiddenException("You do not have permission to view these interviews.");
        }

        return interviewRepository.findByApplicationIdOrderByScheduledAtDesc(applicationId)
                .stream()
                .map(mapper::toInterviewResponse)
                .toList();
    }
}
