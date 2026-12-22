# JobBridge Implementation Checklist

## Phase 1: Project Setup & Configuration
- [x] Inspect workspace and installed toolchain (JDK 25 / Java 21 target, Maven 3.10.2, Node 26, MySQL 8, Docker)
- [x] Create monorepo structure (`backend/`, `frontend/`, `docs/`)
- [x] Add `.gitignore`, `.env.example`, `TODO.md`
- [x] Configure Maven `pom.xml` with Spring Boot 3.5.6, JPA, Security, JWT, Flyway, MySQL, OpenAPI, Actuator, Lombok, H2 (test)
- [x] Configure `application.yml`, `application-dev.yml`, `application-prod.yml`, `application-test.yml`

## Phase 2: Database & Domain Model
- [x] Write Flyway `V1__create_schema.sql` with all 14 normalized tables, FKs, unique constraints, indexes
- [x] Write Flyway `V2__seed_skills.sql` with master skill catalog
- [x] Create `DataInitializer` seeding demo admin, recruiters (2 approved + 1 pending), candidates, companies, jobs, applications, interview, notifications, and report
- [x] Create all enums (`Role`, `AccountStatus`, `JobStatus`, `JobType`, `ExperienceLevel`, `ApplicationStatus`, `InterviewStatus`, `InterviewMode`, `NotificationType`, `ReportStatus`, `SkillProficiency`, `MatchLevel`)
- [x] Create all 14 JPA entities with proper relationships and constraints
- [x] Create all 14 Spring Data JPA repositories with search/filter queries and pagination

## Phase 3: Security, Exceptions, DTOs & Utilities
- [x] Implement `JwtTokenProvider`, `JwtAuthenticationFilter`, `CustomUserDetails`, `CustomUserDetailsService`, `SecurityUtils`
- [x] Configure `SecurityConfig` (stateless JWT, BCrypt, RBAC, CORS, public endpoints, Swagger, Actuator health)
- [x] Implement `GlobalExceptionHandler` with consistent `ApiErrorResponse`
- [x] Implement request/response DTOs with Jakarta Validation
- [x] Implement explicit `EntityMapper`, `SkillMatcherUtil`, and `FileStorageUtil`

## Phase 4: Services & REST Controllers
- [x] Auth (`/api/auth/**`): register candidate/recruiter, login, refresh, logout, forgot/reset password, verify email
- [x] Users (`/api/users/**`): current user profile, change password, contact form
- [x] Candidates (`/api/candidates/**`): profile CRUD, skills CRUD, saved jobs, recommended jobs, dashboard
- [x] Recruiters (`/api/recruiters/**`): recruiter profile, company profile CRUD, dashboard analytics, candidate search/details
- [x] Companies (`/api/companies/**`): public company details
- [x] Jobs (`/api/jobs/**`): public browse/search/filter/sort/paginate, job details, skills, stats, recruiter CRUD, report job
- [x] Resumes (`/api/resumes/**`): PDF upload (magic-byte/type/size validated), list, set primary, authorized download, delete
- [x] Applications (`/api/applications/**`): apply (duplicate prevention + match score), candidate track/withdraw, recruiter list/status update
- [x] Interviews (`/api/interviews/**`): schedule, update/reschedule/feedback, cancel, candidate & recruiter views
- [x] Notifications (`/api/notifications/**`): list, unread count, mark read, mark all read
- [x] Admin (`/api/admin/**`): dashboard & analytics, user management, approve/suspend recruiter, job management, reported job review

## Phase 5: Backend Testing & Verification
- [x] Unit tests with JUnit 5 + Mockito (`SkillMatcherUtilTest`, `ApplicationServiceImplTest`, `AuthServiceImplTest`)
- [x] Integration tests with Spring Boot Test + MockMvc (`JobBridgeIntegrationTest`)
- [x] Verify Maven build and test suite pass (`mvn test` — 8/8 tests passing, BUILD SUCCESS)

## Phase 6: Frontend SaaS UI (React + TypeScript + Vite + Tailwind CSS)
- [x] Configure Vite, Tailwind CSS design tokens, React Router, Axios client with JWT + refresh interceptor
- [x] Reusable SaaS components (Navbar, Footer, Sidebar, Breadcrumbs, Cards, Buttons, Inputs, Badges, Modals, Skeletons, EmptyState, Toast)
- [x] Public pages: Landing, About Us, Contact Us, Browse Jobs, Job Details, Login, Register, Forgot/Reset Password
- [x] Candidate portal (12 pages): Dashboard, Profile, Edit Profile, Resumes, Browse Jobs, Recommended Jobs, Saved Jobs, My Applications, Application Details, Interview Schedule, Notifications, Account Settings
- [x] Recruiter portal (11 pages): Dashboard, Company Profile, Edit Company Profile, Post Job, Manage Jobs, Edit Job, Applicants Management, Candidate Details, Interview Scheduling, Notifications, Account Settings
- [x] Admin portal (8 pages): Dashboard, User Management, Candidate Management, Recruiter Management, Recruiter Approval, Job Management, Reported Jobs, Platform Analytics
- [x] Frontend tests with Vitest + React Testing Library (`JobCard.test.tsx`)
- [x] Verify `npm install`, `npm run build`, and `npm test` (tsc clean, Vite build succeeded, 3/3 Vitest tests passing)

## Phase 7: DevOps & Documentation
- [x] Backend `Dockerfile` & Frontend `Dockerfile` + `nginx.conf`
- [x] `docker-compose.yml` (MySQL 8 + Backend + Frontend with health checks)
- [x] Comprehensive `README.md` with architecture, setup, demo credentials, API overview, design decisions
- [x] Detailed `docs/INTERVIEW_GUIDE.md` covering every major module for Java fresher interviews
