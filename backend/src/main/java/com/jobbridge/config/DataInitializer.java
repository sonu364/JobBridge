package com.jobbridge.config;

import com.jobbridge.entity.*;
import com.jobbridge.enums.*;
import com.jobbridge.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Seeds realistic demonstration data when the database is empty.
 * Skips execution under the 'test' profile so tests control their own fixtures.
 */
@Slf4j
@Component
@Profile("!test")
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CompanyRepository companyRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final SkillRepository skillRepository;
    private final CandidateSkillRepository candidateSkillRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final SavedJobRepository savedJobRepository;
    private final InterviewRepository interviewRepository;
    private final NotificationRepository notificationRepository;
    private final ReportedJobRepository reportedJobRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }
        log.info("Seeding JobBridge demonstration data...");

        // Ensure essential skills exist
        Skill java = getOrCreateSkill("Java", "Backend");
        Skill springBoot = getOrCreateSkill("Spring Boot", "Backend");
        Skill springSecurity = getOrCreateSkill("Spring Security", "Backend");
        Skill jpa = getOrCreateSkill("Spring Data JPA", "Backend");
        Skill mysql = getOrCreateSkill("MySQL", "Database");
        Skill restApis = getOrCreateSkill("REST APIs", "Backend");
        Skill react = getOrCreateSkill("React", "Frontend");
        Skill typescript = getOrCreateSkill("TypeScript", "Frontend");
        Skill tailwind = getOrCreateSkill("Tailwind CSS", "Frontend");
        Skill docker = getOrCreateSkill("Docker", "DevOps");
        Skill git = getOrCreateSkill("Git", "Tools");
        Skill junit = getOrCreateSkill("JUnit", "Testing");
        Skill python = getOrCreateSkill("Python", "Backend");
        Skill sql = getOrCreateSkill("SQL", "Database");
        Skill aws = getOrCreateSkill("AWS", "Cloud");
        Skill dsa = getOrCreateSkill("Data Structures", "Core CS");

        // 1. Admin Account
        User admin = userRepository.save(User.builder()
                .email("admin@jobbridge.dev")
                .password(passwordEncoder.encode("Admin@123"))
                .fullName("Milind Rathod")
                .phone("+91 98234 51029")
                .role(Role.ADMIN)
                .status(AccountStatus.ACTIVE)
                .emailVerified(true)
                .build());

        // 2. Companies
        Company novatech = companyRepository.save(Company.builder()
                .name("NovaTech Systems")
                .industry("Enterprise Software")
                .companySize("201-500 employees")
                .website("https://novatech-systems.example.com")
                .location("Bengaluru, India")
                .headquarters("Bengaluru")
                .foundedYear(2018)
                .description("NovaTech Systems builds cloud-native banking and workflow software powering mid-market enterprises across India and Southeast Asia.")
                .build());

        Company finstack = companyRepository.save(Company.builder()
                .name("FinStack Labs")
                .industry("FinTech")
                .companySize("51-200 employees")
                .website("https://finstack.example.com")
                .location("Hyderabad, India")
                .headquarters("Hyderabad")
                .foundedYear(2020)
                .description("FinStack Labs creates reliable payment orchestration APIs and merchant analytics dashboards for high-growth digital businesses.")
                .build());

        Company cloudorbit = companyRepository.save(Company.builder()
                .name("CloudOrbit Digital")
                .industry("SaaS & Cloud")
                .companySize("51-200 employees")
                .website("https://cloudorbit.example.com")
                .location("Pune, India")
                .headquarters("Pune")
                .foundedYear(2019)
                .description("CloudOrbit delivers modern DevOps tooling and developer portals designed for engineering velocity and clean observability.")
                .build());

        // 3. Recruiters (2 approved, 1 pending admin approval)
        User rec1User = userRepository.save(User.builder()
                .email("recruiter@jobbridge.dev")
                .password(passwordEncoder.encode("Recruiter@123"))
                .fullName("Akash Jadhav")
                .phone("+91 97654 32810")
                .role(Role.RECRUITER)
                .status(AccountStatus.ACTIVE)
                .emailVerified(true)
                .build());
        RecruiterProfile rec1 = recruiterProfileRepository.save(RecruiterProfile.builder()
                .user(rec1User)
                .company(novatech)
                .designation("Lead Technical Recruiter")
                .department("Engineering Hiring")
                .bio("Hiring Java Full Stack and Backend engineers for NovaTech's core platform teams.")
                .approved(true)
                .approvedAt(LocalDateTime.now().minusDays(20))
                .build());

        User rec2User = userRepository.save(User.builder()
                .email("nilesh.jadhav@finstack.example.com")
                .password(passwordEncoder.encode("Recruiter@123"))
                .fullName("Nilesh Jadhav")
                .phone("+91 95182 47390")
                .role(Role.RECRUITER)
                .status(AccountStatus.ACTIVE)
                .emailVerified(true)
                .build());
        RecruiterProfile rec2 = recruiterProfileRepository.save(RecruiterProfile.builder()
                .user(rec2User)
                .company(finstack)
                .designation("Talent Acquisition Manager")
                .department("People & Talent")
                .bio("Building FinStack's next generation of API and product engineering teams.")
                .approved(true)
                .approvedAt(LocalDateTime.now().minusDays(15))
                .build());

        User rec3User = userRepository.save(User.builder()
                .email("dhananjay.dumbre@cloudorbit.example.com")
                .password(passwordEncoder.encode("Recruiter@123"))
                .fullName("Dhananjay Dumbre")
                .phone("+91 96890 12456")
                .role(Role.RECRUITER)
                .status(AccountStatus.PENDING_APPROVAL)
                .emailVerified(true)
                .build());
        recruiterProfileRepository.save(RecruiterProfile.builder()
                .user(rec3User)
                .company(cloudorbit)
                .designation("Engineering Manager")
                .department("Platform")
                .bio("Seeking admin approval to publish CloudOrbit's Q1 engineering openings.")
                .approved(false)
                .build());

        // 4. Candidates
        User cand1User = userRepository.save(User.builder()
                .email("candidate@jobbridge.dev")
                .password(passwordEncoder.encode("Candidate@123"))
                .fullName("Rohit Sawase")
                .phone("+91 94210 68374")
                .role(Role.CANDIDATE)
                .status(AccountStatus.ACTIVE)
                .emailVerified(true)
                .build());
        CandidateProfile cand1 = candidateProfileRepository.save(CandidateProfile.builder()
                .user(cand1User)
                .headline("Java Full Stack Developer | Spring Boot, React & MySQL")
                .bio("Computer Science graduate passionate about building clean REST APIs, relational databases, and responsive SaaS frontends.")
                .location("Bengaluru, India")
                .currentTitle("Junior Java Developer")
                .yearsOfExperience(1)
                .expectedSalary(new BigDecimal("850000"))
                .educationDetails("[{\"degree\":\"B.Tech in Computer Science\",\"institution\":\"VIT Vellore\",\"year\":\"2025\",\"grade\":\"8.7 CGPA\"}]")
                .workExperienceDetails("[{\"role\":\"Software Engineering Intern\",\"company\":\"CodeCraft Solutions\",\"duration\":\"Jan 2025 - Jun 2025\",\"description\":\"Built REST endpoints using Spring Boot, JPA, and MySQL with unit tests in JUnit 5 and Mockito.\"}]")
                .linkedinUrl("https://linkedin.com/in/rohit-sawase-dev")
                .githubUrl("https://github.com/rohit-sawase-dev")
                .openToWork(true)
                .build());

        addCandidateSkills(cand1, List.of(java, springBoot, springSecurity, jpa, mysql, restApis, react, typescript, git, junit));

        User cand2User = userRepository.save(User.builder()
                .email("milind.rathod@example.com")
                .password(passwordEncoder.encode("Candidate@123"))
                .fullName("Milind Rathod")
                .phone("+91 91587 34269")
                .role(Role.CANDIDATE)
                .status(AccountStatus.ACTIVE)
                .emailVerified(true)
                .build());
        CandidateProfile cand2 = candidateProfileRepository.save(CandidateProfile.builder()
                .user(cand2User)
                .headline("Backend Engineer | Java, Spring Boot, SQL & Docker")
                .bio("Focused on reliable backend services, clean SQL modeling, and automated integration testing.")
                .location("Pune, India")
                .currentTitle("Associate Software Engineer")
                .yearsOfExperience(2)
                .expectedSalary(new BigDecimal("1100000"))
                .educationDetails("[{\"degree\":\"B.E. in Information Technology\",\"institution\":\"COEP Pune\",\"year\":\"2024\",\"grade\":\"8.9 CGPA\"}]")
                .openToWork(true)
                .build());
        addCandidateSkills(cand2, List.of(java, springBoot, mysql, sql, docker, junit, dsa));

        // 5. Jobs
        Job job1 = createSeededJob(novatech, rec1, "Java Spring Boot Developer (Fresher)",
                "Join NovaTech's platform engineering group to build scalable, well-tested backend services using Java 21, Spring Boot, Spring Data JPA, and MySQL.",
                "Strong fundamentals in Core Java, OOP, Spring Boot, REST APIs, and relational databases (MySQL). Familiarity with Git and JUnit is a plus.",
                "Design and maintain RESTful APIs, write clean JPA queries, collaborate with frontend engineers, and participate in code reviews.",
                "Bengaluru, India", true, JobType.FULL_TIME, ExperienceLevel.FRESHER,
                new BigDecimal("600000"), new BigDecimal("950000"), 3,
                List.of(java, springBoot, jpa, mysql, restApis), List.of(springSecurity, junit, git));

        Job job2 = createSeededJob(novatech, rec1, "Full Stack Java & React Developer",
                "Build customer-facing SaaS workflows combining a Spring Boot REST API with a clean React, TypeScript, and Tailwind CSS interface.",
                "Hands-on project or work experience with Java, Spring Boot, React, TypeScript, and MySQL.",
                "Deliver end-to-end features from database schema migrations to accessible React screens and automated tests.",
                "Bengaluru, India", true, JobType.FULL_TIME, ExperienceLevel.JUNIOR,
                new BigDecimal("800000"), new BigDecimal("1400000"), 2,
                List.of(java, springBoot, react, typescript, mysql), List.of(tailwind, restApis, docker));

        Job job3 = createSeededJob(finstack, rec2, "Backend Software Engineer - Payments",
                "Work on FinStack's settlement and reconciliation services handling thousands of merchant transactions daily.",
                "Solid knowledge of Java, Spring Boot, SQL indexing, transactions, and API security.",
                "Implement idempotent APIs, optimize database queries, write integration tests, and monitor service health.",
                "Hyderabad, India", false, JobType.FULL_TIME, ExperienceLevel.MID,
                new BigDecimal("1200000"), new BigDecimal("2000000"), 2,
                List.of(java, springBoot, springSecurity, mysql, restApis), List.of(docker, aws, dsa));

        Job job4 = createSeededJob(finstack, rec2, "Frontend Engineer (React + TypeScript)",
                "Craft fast, accessible financial dashboards with React, TypeScript, Tailwind CSS, and Recharts data visualizations.",
                "Proficiency in React, TypeScript, modern CSS/Tailwind, and consuming REST APIs.",
                "Build reusable UI components, improve loading states and accessibility, and partner closely with product designers.",
                "Hyderabad, India", true, JobType.FULL_TIME, ExperienceLevel.JUNIOR,
                new BigDecimal("700000"), new BigDecimal("1200000"), 1,
                List.of(react, typescript, tailwind), List.of(restApis, git));

        Job job5 = createSeededJob(novatech, rec1, "Java Backend Internship",
                "Six-month paid engineering internship mentoring freshers on real production Spring Boot services, code reviews, and Agile workflows.",
                "Final-year student or recent graduate with Core Java, OOP, SQL, and basic Spring Boot knowledge.",
                "Work alongside senior engineers to build internal tools, add test coverage, and fix backend bugs.",
                "Bengaluru, India", true, JobType.INTERNSHIP, ExperienceLevel.FRESHER,
                new BigDecimal("240000"), new BigDecimal("360000"), 4,
                List.of(java, sql, git), List.of(springBoot, junit));

        Job job6 = createSeededJob(finstack, rec2, "Data & Python Automation Engineer",
                "Develop Python ETL utilities and SQL reporting pipelines supporting merchant risk and operations teams.",
                "Experience with Python, SQL, REST APIs, and basic Linux/Git workflows.",
                "Automate daily data checks, maintain analytics tables, and collaborate with backend engineers.",
                "Mumbai, India", false, JobType.CONTRACT, ExperienceLevel.MID,
                new BigDecimal("900000"), new BigDecimal("1500000"), 1,
                List.of(python, sql, git), List.of(docker, aws));

        // 6. Seeded Applications & Interview
        Application app1 = applicationRepository.save(Application.builder()
                .job(job1)
                .candidate(cand1)
                .coverLetter("I recently completed my Java Full Stack internship using Spring Boot, JPA, and MySQL, and I am very excited about NovaTech's platform role.")
                .status(ApplicationStatus.INTERVIEW_SCHEDULED)
                .matchScore(100)
                .recruiterNotes("Strong fresher profile with solid Spring Boot + React fundamentals.")
                .build());

        applicationRepository.save(Application.builder()
                .job(job2)
                .candidate(cand1)
                .coverLetter("I love building complete features across Spring Boot and React/TypeScript.")
                .status(ApplicationStatus.SHORTLISTED)
                .matchScore(85)
                .build());

        applicationRepository.save(Application.builder()
                .job(job1)
                .candidate(cand2)
                .coverLetter("Bringing 2 years of Java and SQL backend experience to NovaTech.")
                .status(ApplicationStatus.UNDER_REVIEW)
                .matchScore(73)
                .build());

        savedJobRepository.save(SavedJob.builder().candidate(cand1).job(job3).build());
        savedJobRepository.save(SavedJob.builder().candidate(cand1).job(job4).build());

        interviewRepository.save(Interview.builder()
                .application(app1)
                .scheduledBy(rec1User)
                .scheduledAt(LocalDateTime.now().plusDays(2).withHour(11).withMinute(0).withSecond(0).withNano(0))
                .durationMinutes(45)
                .mode(InterviewMode.ONLINE)
                .meetingLinkOrLocation("https://meet.jobbridge.dev/novatech-java-round1")
                .interviewerName("Dhananjay Dumbre (Senior Engineer)")
                .notes("Round 1: Core Java, OOP, Spring Boot basics, and SQL query discussion.")
                .status(InterviewStatus.SCHEDULED)
                .build());

        // 7. Seeded Notifications
        notificationRepository.save(Notification.builder()
                .user(cand1User)
                .type(NotificationType.INTERVIEW_SCHEDULED)
                .title("Interview Scheduled")
                .message("Your Round 1 technical interview for Java Spring Boot Developer (Fresher) at NovaTech Systems is scheduled in 2 days.")
                .link("/candidate/interviews")
                .read(false)
                .build());
        notificationRepository.save(Notification.builder()
                .user(rec1User)
                .type(NotificationType.NEW_APPLICATION)
                .title("New Application Received")
                .message("Milind Rathod applied for Java Spring Boot Developer (Fresher) (73% skill match).")
                .link("/recruiter/applicants")
                .read(false)
                .build());
        notificationRepository.save(Notification.builder()
                .user(admin)
                .type(NotificationType.SYSTEM)
                .title("Recruiter Approval Pending")
                .message("Dhananjay Dumbre from CloudOrbit Digital is waiting for admin approval.")
                .link("/admin/approvals")
                .read(false)
                .build());

        // 8. Seeded Reported Job for Admin Moderation Demo
        reportedJobRepository.save(ReportedJob.builder()
                .job(job6)
                .reportedBy(cand1User)
                .reason("Unclear compensation structure")
                .description("Please clarify whether the listed compensation is annual or for the full contract duration.")
                .status(ReportStatus.PENDING)
                .build());

        log.info("JobBridge demo seed completed successfully.");
    }

    private Skill getOrCreateSkill(String name, String category) {
        return skillRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> skillRepository.save(Skill.builder().name(name).category(category).build()));
    }

    private void addCandidateSkills(CandidateProfile candidate, List<Skill> skills) {
        for (Skill skill : skills) {
            candidateSkillRepository.save(CandidateSkill.builder()
                    .candidate(candidate)
                    .skill(skill)
                    .proficiency(SkillProficiency.INTERMEDIATE)
                    .build());
        }
    }

    private Job createSeededJob(Company company, RecruiterProfile recruiter, String title,
                                String description, String requirements, String responsibilities,
                                String location, boolean remoteAllowed, JobType jobType,
                                ExperienceLevel experienceLevel, BigDecimal salaryMin, BigDecimal salaryMax,
                                int openPositions, List<Skill> requiredSkills, List<Skill> preferredSkills) {
        Job job = Job.builder()
                .company(company)
                .recruiter(recruiter)
                .title(title)
                .description(description)
                .requirements(requirements)
                .responsibilities(responsibilities)
                .location(location)
                .remoteAllowed(remoteAllowed)
                .jobType(jobType)
                .experienceLevel(experienceLevel)
                .salaryMin(salaryMin)
                .salaryMax(salaryMax)
                .currency("INR")
                .openPositions(openPositions)
                .applicationDeadline(LocalDate.now().plusDays(45))
                .status(JobStatus.ACTIVE)
                .viewsCount(42L)
                .build();

        for (Skill s : requiredSkills) {
            job.getJobSkills().add(JobSkill.builder().job(job).skill(s).required(true).build());
        }
        for (Skill s : preferredSkills) {
            job.getJobSkills().add(JobSkill.builder().job(job).skill(s).required(false).build());
        }
        return jobRepository.save(job);
    }
}
