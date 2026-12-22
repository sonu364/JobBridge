# JobBridge — Job Search & Recruitment SaaS Platform

JobBridge is a clean, production-minded monolithic **Java Full Stack** recruitment platform connecting candidates, recruiters, and administrators. It is intentionally designed with straightforward, maintainable Java, Spring Boot 3, Spring Data JPA, MySQL 8, React, TypeScript, and Tailwind CSS — free of unnecessary distributed-system bloat so every decision can be clearly explained in a technical interview.

---

## Core Features

- **Authentication & Authorization**: Candidate and recruiter registration, BCrypt password hashing, JWT access + refresh tokens, role-based access control (`CANDIDATE`, `RECRUITER`, `ADMIN`), logout token revocation, email verification, and password reset flow.
- **Candidate Portal**: Profile management (education, work experience, links), skill catalog, PDF resume uploads with magic-byte validation, job search/filtering/sorting/pagination, saved jobs, recommended jobs, job applications with duplicate prevention, withdrawal, status tracking, interview schedule, and notifications.
- **Recruiter Portal**: Company profile management, recruiter approval workflow, job posting/editing/deletion, applicant management with filtering & notes, authorized resume downloads, shortlisting/rejection/offers, interview scheduling & feedback, and recruitment analytics (Recharts).
- **Admin Portal**: Platform analytics dashboard, user management (activate/suspend), candidate & recruiter lists, recruiter approval queue, job moderation, and reported job review.
- **Selected Value-Add Features**:
  1. **Skill-Based Job Matching**: Deterministic plain-Java weighting (`required = 2×`, `preferred = 1×`) in `SkillMatcherUtil`.
  2. **Interview Scheduling**: End-to-end scheduling, rescheduling, cancellation, mode (`ONLINE`, `IN_PERSON`, `PHONE`), and feedback.
  3. **In-App Notifications**: Real-time unread count and status updates for applications, interviews, recruiter approvals, and job reports.

---

## Architecture & Tech Stack

**Backend (`backend/`)** — Layered Monolith:
- Java 21 (bytecode target), Spring Boot 3.5.6
- Spring Web, Spring Data JPA / Hibernate, Spring Security, Jakarta Validation
- JJWT 0.12.6 (HMAC-SHA256 JWT access & refresh tokens)
- MySQL 8 + Flyway migrations (`V1__create_schema.sql`, `V2__seed_skills.sql`)
- Springdoc OpenAPI / Swagger UI (`/swagger-ui.html`) & Spring Boot Actuator (`/actuator/health`)
- JUnit 5, Mockito, Spring Boot Test, MockMvc, H2 (test profile)

**Frontend (`frontend/`)**:
- React 19, TypeScript, Vite, Tailwind CSS v4
- React Router v7, Axios (with JWT request & refresh-token response interceptors)
- React Hook Form + Zod validation, Lucide React icons, Recharts
- Vitest + React Testing Library

**DevOps**:
- Multi-stage Dockerfiles (`backend/Dockerfile`, `frontend/Dockerfile` + Nginx proxy)
- `docker-compose.yml` (MySQL 8 + Backend + Frontend with health checks)

---

## Key Design Decisions

1. **Monolithic Layered Architecture**: `controller → service → service.impl → repository → entity`, with explicit `mapper`, `dto/request`, `dto/response`, `security`, `exception`, `enums`, and `util` packages. Easier to deploy, debug, transact, and explain than microservices for this domain scale.
2. **Normalized 14-Table MySQL Schema**: `users`, `companies`, `candidate_profiles`, `recruiter_profiles`, `skills`, `candidate_skills`, `jobs`, `job_skills`, `resumes`, `applications`, `saved_jobs`, `interviews`, `notifications`, `reported_jobs`.
3. **Dual-Layer Duplicate Application Prevention**: Checked in `ApplicationServiceImpl` (returns clean `409 Conflict`) **and** enforced via `UNIQUE (job_id, candidate_id)` (`uk_application_job_candidate`) in MySQL to prevent race conditions.
4. **Explicit `EntityMapper` Instead of Magic Codegen**: Plain Java mapping prevents lazy-serialization crashes, never exposes password hashes or tokens, and is effortless to step through in interviews.
5. **Secure Resume Storage**: PDF-only extension check, MIME check, `%PDF` magic-byte header verification, 5 MB limit, UUID filenames, path-traversal normalization, and ownership authorization on downloads.
6. **Transparent Skill Matching**: Pure Java `SkillMatcherUtil` calculates match score, match level, matched skills, and missing skills — no black-box ML needed.

---

## Running Locally

### Option 1: Docker Compose (Recommended)
```bash
cp .env.example .env
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8080/api`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- Health Check: `http://localhost:8080/actuator/health`

### Option 2: Run Manually

**1. MySQL 8**
Create the database (or let dev URL create it automatically):
```sql
CREATE DATABASE jobbridge;
```

**2. Backend**
```bash
cd backend
# Set DB_URL, DB_USERNAME, DB_PASSWORD if different from root/root
mvn spring-boot:run
```

**3. Frontend**
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` to `http://localhost:8080`.

---

## Demo Credentials (Seeded on First Startup)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Candidate** | `candidate@jobbridge.dev` | `Candidate@123` |
| **Recruiter** (Approved) | `recruiter@jobbridge.dev` | `Recruiter@123` |
| **Admin** | `admin@jobbridge.dev` | `Admin@123` |

*(Additional sample recruiter `dhananjay.dumbre@cloudorbit.example.com` / `Recruiter@123` is seeded in `PENDING_APPROVAL` status so you can demo the Admin approval workflow immediately.)*

---

## Verification & Tests

```bash
# Backend unit + MockMvc integration tests
cd backend && mvn test

# Frontend TypeScript check, production build & Vitest tests
cd frontend && npm run build && npm test
```

---

## REST API Overview

Full interactive documentation is available at `/swagger-ui.html`:

- `/api/auth/**` — Register candidate/recruiter, login, refresh token, logout, verify email, forgot/reset password
- `/api/users/**` — Current user profile, password change, public contact form
- `/api/candidates/**` — Dashboard, profile CRUD, skills CRUD, saved jobs, recommended jobs
- `/api/recruiters/**` — Dashboard, recruiter & company profiles, posted jobs, candidate search/details
- `/api/companies/{id}` — Public company details
- `/api/jobs/**` — Search/filter/paginate jobs, job details, skills catalog, public stats, CRUD (recruiter), report job
- `/api/resumes/**` — Upload PDF, list, set primary, authorized download, delete
- `/api/applications/**` — Apply, my applications, recruiter applicants, details, withdraw, status update
- `/api/interviews/**` — Schedule, update/feedback, cancel, candidate/recruiter lists
- `/api/notifications/**` — List, unread count, mark read, mark all read
- `/api/admin/**` — Dashboard/analytics, user status management, recruiter approvals, job moderation, reported jobs

---

## Interview Preparation Guide

See [`docs/INTERVIEW_GUIDE.md`](docs/INTERVIEW_GUIDE.md) for a module-by-module breakdown explaining what every feature does, why it exists, internal flow, Spring annotations, database tables, REST APIs, frontend communication, and problems solved.
