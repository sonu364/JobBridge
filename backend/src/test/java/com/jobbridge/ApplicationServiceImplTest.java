package com.jobbridge;

import com.jobbridge.dto.request.RecruitmentRequests.ApplyJobRequest;
import com.jobbridge.dto.request.RecruitmentRequests.UpdateApplicationStatusRequest;
import com.jobbridge.dto.response.ApiResponses.ApplicationResponse;
import com.jobbridge.entity.*;
import com.jobbridge.enums.*;
import com.jobbridge.exception.DuplicateResourceException;
import com.jobbridge.exception.ForbiddenException;
import com.jobbridge.mapper.EntityMapper;
import com.jobbridge.repository.*;
import com.jobbridge.service.NotificationService;
import com.jobbridge.service.impl.ApplicationServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceImplTest {

    @Mock private ApplicationRepository applicationRepository;
    @Mock private JobRepository jobRepository;
    @Mock private CandidateProfileRepository candidateProfileRepository;
    @Mock private RecruiterProfileRepository recruiterProfileRepository;
    @Mock private ResumeRepository resumeRepository;
    @Mock private UserRepository userRepository;
    @Mock private NotificationService notificationService;
    @Spy private EntityMapper mapper = new EntityMapper();

    @InjectMocks
    private ApplicationServiceImpl applicationService;

    private User candidateUser;
    private CandidateProfile candidate;
    private User recruiterUser;
    private RecruiterProfile recruiter;
    private Company company;
    private Job job;

    @BeforeEach
    void setUp() {
        candidateUser = User.builder().id(10L).email("cand@test.com").fullName("Test Candidate").role(Role.CANDIDATE).build();
        Skill javaSkill = Skill.builder().id(1L).name("Java").build();
        candidate = CandidateProfile.builder().id(100L).user(candidateUser)
                .skills(List.of(CandidateSkill.builder().skill(javaSkill).build())).build();

        recruiterUser = User.builder().id(20L).email("rec@test.com").fullName("Test Recruiter").role(Role.RECRUITER).build();
        company = Company.builder().id(30L).name("Acme Corp").build();
        recruiter = RecruiterProfile.builder().id(200L).user(recruiterUser).company(company).approved(true).build();

        job = Job.builder().id(50L).title("Java Dev").location("Bengaluru").jobType(JobType.FULL_TIME)
                .experienceLevel(ExperienceLevel.FRESHER).status(JobStatus.ACTIVE).company(company).recruiter(recruiter)
                .jobSkills(List.of(JobSkill.builder().skill(javaSkill).required(true).build())).build();
    }

    @Test
    void applyForJob_shouldPreventDuplicateApplication() {
        ApplyJobRequest req = new ApplyJobRequest();
        req.setJobId(50L);

        when(candidateProfileRepository.findByUserId(10L)).thenReturn(Optional.of(candidate));
        when(jobRepository.findById(50L)).thenReturn(Optional.of(job));
        when(applicationRepository.existsByJobIdAndCandidateId(50L, 100L)).thenReturn(true);

        assertThrows(DuplicateResourceException.class, () -> applicationService.applyForJob(10L, req));
        verify(applicationRepository, never()).save(any());
    }

    @Test
    void applyForJob_shouldCalculateMatchScoreAndNotifyRecruiter() {
        ApplyJobRequest req = new ApplyJobRequest();
        req.setJobId(50L);
        req.setCoverLetter("Excited to apply!");

        when(candidateProfileRepository.findByUserId(10L)).thenReturn(Optional.of(candidate));
        when(jobRepository.findById(50L)).thenReturn(Optional.of(job));
        when(applicationRepository.existsByJobIdAndCandidateId(50L, 100L)).thenReturn(false);
        when(resumeRepository.findByCandidateIdAndPrimaryTrue(100L)).thenReturn(Optional.empty());
        when(applicationRepository.save(any(Application.class))).thenAnswer(inv -> {
            Application a = inv.getArgument(0);
            a.setId(999L);
            return a;
        });

        ApplicationResponse response = applicationService.applyForJob(10L, req);

        assertEquals(999L, response.getId());
        assertEquals(ApplicationStatus.APPLIED, response.getStatus());
        assertEquals(100, response.getMatchScore());
        verify(notificationService, times(1)).createNotification(
                eq(recruiterUser), eq(NotificationType.NEW_APPLICATION), anyString(), anyString(), anyString());
    }

    @Test
    void updateStatus_shouldRejectUnauthorizedRecruiter() {
        RecruiterProfile otherRecruiter = RecruiterProfile.builder().id(999L).build();
        Application app = Application.builder().id(1L).job(job).candidate(candidate).status(ApplicationStatus.APPLIED).build();
        UpdateApplicationStatusRequest req = new UpdateApplicationStatusRequest();
        req.setStatus(ApplicationStatus.SHORTLISTED);

        when(recruiterProfileRepository.findByUserId(99L)).thenReturn(Optional.of(otherRecruiter));
        when(applicationRepository.findById(1L)).thenReturn(Optional.of(app));

        assertThrows(ForbiddenException.class, () -> applicationService.updateApplicationStatus(99L, 1L, req));
    }
}
