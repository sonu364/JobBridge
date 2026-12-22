package com.jobbridge.service;

import com.jobbridge.dto.request.RecruitmentRequests.*;
import com.jobbridge.dto.response.ApiResponses.InterviewResponse;
import com.jobbridge.dto.response.PageResponse;

import java.util.List;

public interface InterviewService {
    InterviewResponse scheduleInterview(Long recruiterUserId, ScheduleInterviewRequest request);
    InterviewResponse updateInterview(Long recruiterUserId, Long interviewId, UpdateInterviewRequest request);
    void cancelInterview(Long recruiterUserId, Long interviewId);
    PageResponse<InterviewResponse> getCandidateInterviews(Long candidateUserId, int page, int size);
    PageResponse<InterviewResponse> getRecruiterInterviews(Long recruiterUserId, int page, int size);
    List<InterviewResponse> getInterviewsForApplication(Long requesterUserId, Long applicationId);
}
