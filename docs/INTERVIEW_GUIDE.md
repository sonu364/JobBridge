# JobBridge — Technical Interview Preparation Guide

This document explains every major module in **JobBridge** in plain, interview-ready terms so you can confidently explain, demonstrate, and defend the entire project.

---

## 1. Authentication & Role-Based Authorization (JWT + Spring Security)

- **What it does**: Handles candidate/recruiter registration, secure login, BCrypt password hashing, stateless JWT access tokens, refresh token rotation, logout revocation, email verification, and password reset.
- **Why it is required**: Every recruitment platform must verify user identity and strictly separate permissions between `CANDIDATE`, `RECRUITER`, and `ADMIN`.
- **How it works internally**:
  1. `AuthServiceImpl` hashes passwords with `BCryptPasswordEncoder` before saving `User`.
  2. On login, Spring Security's `AuthenticationManager` delegates to `CustomUserDetailsService` to load the user and verify the password hash.
  3. `JwtTokenProvider` signs two HMAC-SHA256 tokens using JJWT 0.12.x: a short-lived `ACCESS` token and a longer-lived `REFRESH` token (persisted on `users.refresh_token` so logout/suspension revokes it).
  4. On every incoming request, `JwtAuthenticationFilter` (`OncePerRequestFilter`) reads the `Authorization: Bearer <token>` header, validates signature/expiry, verifies `type == ACCESS`, loads `UserDetails`, and populates `SecurityContextHolder`.
- **Key Spring Boot annotations**: `@Configuration`, `@EnableWebSecurity`, `@EnableMethodSecurity`, `@Bean`, `@RestController`, `@Valid`, `@Transactional`, `@Value`, `@PreAuthorize("hasRole('...')")`.
- **Database tables**: `users`, `candidate_profiles`, `recruiter_profiles`, `companies`.
- **REST APIs**: `POST /api/auth/register/candidate`, `POST /api/auth/register/recruiter`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/verify-email`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `GET/PUT /api/users/me`, `PATCH /api/users/me/password`.
- **Frontend communication**: `AuthContext` stores tokens in `localStorage`. Axios request interceptor (`src/api/client.ts`) attaches `Bearer` token; response interceptor catches `401`, queues concurrent requests, calls `/api/auth/refresh`, and retries transparently.
- **Technical problems solved**:
  - Prevents role spoofing because roles are loaded from DB on every request, never trusted from the frontend.
  - Prevents refresh token reuse after logout or account suspension.
  - Uses uniform `ApiErrorResponse` for `401` and `403` security errors.

---

## 2. Candidate Profile, Skills & Saved Jobs

- **What it does**: Lets candidates manage bio, location, links, education, work experience, technical skills with proficiency levels, profile completion percentage, and saved jobs.
- **Why it is required**: Structured candidate data powers recruiter evaluation and deterministic skill-based job matching.
- **How it works internally**: `CandidateServiceImpl` fetches the authenticated user's `CandidateProfile` via `user_id` (ensuring a candidate can only edit their own profile). Skills are normalized in the master `skills` table and linked through `candidate_skills` with a unique constraint on `(candidate_id, skill_id)`.
- **Key Spring Boot annotations**: `@Service`, `@RequiredArgsConstructor`, `@Transactional`, `@PreAuthorize("hasRole('CANDIDATE')")`, `@PathVariable`, `@RequestBody`.
- **Database tables**: `candidate_profiles`, `skills`, `candidate_skills`, `saved_jobs`.
- **REST APIs**: `GET /api/candidates/dashboard`, `GET/PUT /api/candidates/profile`, `POST /api/candidates/skills`, `DELETE /api/candidates/skills/{skillId}`, `GET /api/candidates/saved-jobs`, `POST/DELETE /api/candidates/saved-jobs/{jobId}`, `GET /api/candidates/recommended-jobs`.
- **Frontend communication**: `CandidateProfilePage`, `CandidateEditProfilePage`, and `SavedJobsPage` call typed helpers in `candidateApi`.
- **Technical problems solved**: Avoids duplicate skill records using `findByNameIgnoreCase` and prevents duplicate bookmarks via `UNIQUE (candidate_id, job_id)`.

---

## 3. Job Posting, Search, Filtering & Pagination

- **What it does**: Publicly searchable/filterable job board with sorting and pagination; approved recruiters can create, edit, and delete their own job postings.
- **Why it is required**: Core marketplace functionality allowing candidates to find relevant roles efficiently without loading the entire table into memory.
- **How it works internally**: `JobRepository.searchJobs(...)` uses a single clean JPQL query with optional parameters (`:keyword`, `:location`, `:jobType`, `:experienceLevel`, `:remoteOnly`, `:minSalary`) and Spring Data's `Pageable`. `JobServiceImpl` validates an allowlist of sort columns (`ALLOWED_SORT_FIELDS`) to prevent invalid or unsafe sort injection. Ownership checks verify `job.getRecruiter().getId().equals(recruiter.getId())` before updates or deletes.
- **Key Spring Boot annotations**: `@Query`, `@Param`, `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`, `@RequestParam`.
- **Database tables**: `jobs`, `job_skills`, `skills`, `companies`, `recruiter_profiles`.
- **REST APIs**: `GET /api/jobs`, `GET /api/jobs/{id}`, `GET /api/jobs/skills`, `GET /api/jobs/stats/public`, `POST /api/jobs`, `PUT /api/jobs/{id}`, `DELETE /api/jobs/{id}`, `POST /api/jobs/{id}/report`.
- **Frontend communication**: `BrowseJobsPage` syncs filter controls with query params and calls `jobsApi.search(...)`, displaying skeletons while loading and clean empty states when no results match.
- **Technical problems solved**:
  - Prevents unapproved recruiters from publishing jobs.
  - Prevents salary inversion (`salaryMin > salaryMax`).
  - Uses `DISTINCT` in JPQL join query to avoid duplicate job rows when matching multiple skills.

---

## 4. Secure PDF Resume Upload & Download

- **What it does**: Allows candidates to upload multiple PDF resumes, mark one as primary, download their own PDFs, and delete unused files. Authorized recruiters and admins can download applicant resumes.
- **Why it is required**: Recruitment workflows depend on verified resume documents without exposing server filesystem paths or allowing malicious uploads.
- **How it works internally**: `FileStorageUtil` performs 5 checks: (1) non-empty & ≤ 5 MB, (2) filename sanitized without `..`, (3) `.pdf` extension, (4) MIME type validation, (5) `%PDF` magic-byte header verification. Files are saved with random UUID names inside the normalized upload directory. Downloads check role and ownership before streaming a `Resource` with `Content-Disposition: attachment`.
- **Key Spring Boot annotations**: `@Component`, `@Value`, `@RequestParam("file") MultipartFile`, `ResponseEntity<Resource>`.
- **Database tables**: `resumes`.
- **REST APIs**: `POST /api/resumes`, `GET /api/resumes`, `PATCH /api/resumes/{resumeId}/primary`, `DELETE /api/resumes/{resumeId}`, `GET /api/resumes/{resumeId}/download`.
- **Frontend communication**: `resumesApi.upload` sends `multipart/form-data`; `resumesApi.download` fetches as a `blob` with the JWT header (so auth headers work, unlike a bare `<a href>`) and triggers a browser file download.
- **Technical problems solved**: Blocks fake `.pdf` renamed text/executable files via magic-byte check, prevents path traversal, and avoids unauthorized cross-user downloads.

---

## 5. Applications & Duplicate Prevention

- **What it does**: Lets candidates apply to active jobs with a selected resume and cover letter, track status updates, and withdraw. Recruiters view applicants, filter by job/stage, add internal notes, and update status.
- **Why it is required**: Core end-to-end hiring pipeline connecting candidates and recruiters.
- **How it works internally**:
  - When applying, `ApplicationServiceImpl` checks `job.getStatus() == ACTIVE`, checks `existsByJobIdAndCandidateId(...)` (throws `DuplicateResourceException` → `409 Conflict`), computes `matchScore` using `SkillMatcherUtil`, saves the application, and triggers an in-app notification to the recruiter.
  - Even under concurrent double-click requests, MySQL enforces `CONSTRAINT uk_application_job_candidate UNIQUE (job_id, candidate_id)`, caught by `GlobalExceptionHandler` as `DataIntegrityViolationException` → `409 Conflict`.
- **Key Spring Boot annotations**: `@Transactional`, `@Table(uniqueConstraints = ...)`, `@ExceptionHandler(DataIntegrityViolationException.class)`.
- **Database tables**: `applications`, `jobs`, `candidate_profiles`, `resumes`, `notifications`.
- **REST APIs**: `POST /api/applications`, `GET /api/applications/my`, `GET /api/applications/recruiter`, `GET /api/applications/{id}`, `PATCH /api/applications/{id}/withdraw`, `PATCH /api/applications/{id}/status`.
- **Frontend communication**: `JobDetailsPage` opens the Apply modal; `MyApplicationsPage` and `ApplicantsManagementPage` render tabular pipeline views with status badges and pagination.
- **Technical problems solved**: Prevents duplicate applications both logically and at the database constraint level, prevents candidates from attaching another user's resume, and prevents recruiters from modifying other recruiters' applicants.

---

## 6. Skill-Based Job Matching (`SkillMatcherUtil`)

- **What it does**: Scores how well a candidate's skills match any job posting (0–100%), categorizes it (`EXCELLENT`, `GOOD`, `PARTIAL`, `LOW`), and lists exact matched and missing skills.
- **Why it is required**: Gives candidates instant feedback before applying and helps recruiters prioritize strong applicants.
- **How it works internally**: Pure Java utility using a `HashSet` of lowercased candidate skill names for `O(1)` lookup. Required job skills carry weight `2`, preferred skills carry weight `1`. Score is `Math.round((matchedWeight * 100.0) / totalWeight)`.
- **Technical problems solved**: Case-insensitive matching, graceful handling of empty skill lists, and zero external API or ML complexity.

---

## 7. Interview Scheduling & Basic Notifications

- **What it does**: Recruiters schedule, reschedule, complete (with feedback), or cancel interviews for an application. Both sides see upcoming schedules and receive in-app notifications for key events.
- **Why it is required**: Completes the recruitment lifecycle from application to interview decision.
- **How it works internally**: Scheduling an interview verifies recruiter ownership, verifies the date is in the future, creates an `Interview` record, automatically updates `Application.status` to `INTERVIEW_SCHEDULED`, and inserts a `Notification` for the candidate.
- **Database tables**: `interviews`, `applications`, `notifications`.
- **REST APIs**: `POST /api/interviews`, `PUT /api/interviews/{id}`, `DELETE /api/interviews/{id}`, `GET /api/interviews/candidate`, `GET /api/interviews/recruiter`, `GET /api/interviews/application/{applicationId}`, `GET /api/notifications`, `GET /api/notifications/unread-count`, `PATCH /api/notifications/{id}/read`, `PATCH /api/notifications/read-all`.
- **Frontend communication**: Modal scheduling inside `ApplicantsManagementPage`, management views in `RecruiterInterviewsPage` and `CandidateInterviewsPage`, and live unread count badge in `DashboardLayout`.

---

## 8. Admin Moderation & Platform Analytics

- **What it does**: Gives admins visibility into platform metrics (users, jobs, applications, charts), user suspension/reactivation, recruiter approvals, job status moderation, and reported job resolution.
- **Why it is required**: Prevents spam/fraudulent postings and ensures only verified recruiters can publish roles.
- **How it works internally**: Protected at both route level (`SecurityConfig` `.requestMatchers("/api/admin/**").hasRole("ADMIN")`) and method level (`@PreAuthorize("hasRole('ADMIN')")`). Aggregates counts using JPA `COUNT` and `GROUP BY` queries for Recharts bar/pie visualizations.
- **Database tables**: `users`, `recruiter_profiles`, `companies`, `jobs`, `applications`, `reported_jobs`, `notifications`.
- **REST APIs**: `GET /api/admin/dashboard`, `GET /api/admin/users`, `PATCH /api/admin/users/{id}/status`, `GET /api/admin/recruiters`, `PATCH /api/admin/recruiters/{id}/approve`, `GET /api/admin/jobs`, `PATCH /api/admin/jobs/{id}/status`, `DELETE /api/admin/jobs/{id}`, `GET /api/admin/reports`, `PATCH /api/admin/reports/{id}`.
- **Technical problems solved**: Prevents self-suspension by an admin, revokes refresh tokens immediately when a user is suspended, and notifies recruiters on approval or listing removal.

---

## Common Interview Questions You Can Answer About JobBridge

1. **Why monolith instead of microservices?** Lower operational overhead, ACID transactions across entities (e.g., scheduling interview + updating application + inserting notification in one `@Transactional` method), and faster iteration for a focused recruitment platform.
2. **How do you prevent lazy-loading / recursive JSON serialization issues?** Every controller returns DTOs built by `EntityMapper` inside `@Transactional` service methods (`open-in-view: false`), never raw JPA entities.
3. **Why use Flyway instead of `hibernate.ddl-auto=update`?** Predictable, version-controlled schema migrations across dev/staging/prod, while `ddl-auto: validate` confirms JPA entities match the real SQL schema at startup.
4. **How are exceptions handled centrally?** `GlobalExceptionHandler` (`@RestControllerAdvice`) maps domain exceptions, validation errors, and constraint violations to a single consistent `ApiErrorResponse` JSON structure with accurate HTTP status codes (`400`, `401`, `403`, `404`, `409`, `500`).
