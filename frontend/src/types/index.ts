export type Role = 'CANDIDATE' | 'RECRUITER' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'PENDING_APPROVAL' | 'SUSPENDED';
export type JobStatus = 'ACTIVE' | 'CLOSED' | 'DRAFT' | 'REMOVED';
export type JobType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';
export type ExperienceLevel = 'FRESHER' | 'JUNIOR' | 'MID' | 'SENIOR' | 'LEAD';
export type ApplicationStatus =
  | 'APPLIED'
  | 'UNDER_REVIEW'
  | 'SHORTLISTED'
  | 'INTERVIEW_SCHEDULED'
  | 'OFFERED'
  | 'REJECTED'
  | 'WITHDRAWN';
export type InterviewStatus = 'SCHEDULED' | 'RESCHEDULED' | 'COMPLETED' | 'CANCELLED';
export type InterviewMode = 'ONLINE' | 'IN_PERSON' | 'PHONE';
export type ReportStatus = 'PENDING' | 'REVIEWED' | 'RESOLVED' | 'DISMISSED';
export type SkillProficiency = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
export type MatchLevel = 'EXCELLENT' | 'GOOD' | 'PARTIAL' | 'LOW';

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface User {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: Role;
  status: AccountStatus;
  emailVerified: boolean;
  recruiterApproved?: boolean;
  profileId?: number;
  companyId?: number;
  companyName?: string;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
  verificationTokenPreview?: string;
}

export interface Skill {
  id: number;
  name: string;
  category?: string;
  proficiency?: SkillProficiency;
  required?: boolean;
}

export interface Company {
  id: number;
  name: string;
  industry?: string;
  companySize?: string;
  website?: string;
  location?: string;
  headquarters?: string;
  description?: string;
  foundedYear?: number;
  logoUrl?: string;
  createdAt?: string;
}

export interface Resume {
  id: number;
  originalFileName: string;
  contentType: string;
  fileSize: number;
  primary: boolean;
  uploadedAt: string;
}

export interface CandidateProfile {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  headline?: string;
  bio?: string;
  location?: string;
  currentTitle?: string;
  yearsOfExperience?: number;
  expectedSalary?: number;
  educationDetails?: string;
  workExperienceDetails?: string;
  linkedinUrl?: string;
  githubUrl?: string;
  portfolioUrl?: string;
  openToWork: boolean;
  skills: Skill[];
  resumes: Resume[];
  profileCompletion: number;
  updatedAt?: string;
}

export interface RecruiterProfile {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  phone?: string;
  accountStatus: AccountStatus;
  designation?: string;
  department?: string;
  bio?: string;
  approved: boolean;
  approvedAt?: string;
  company?: Company;
  createdAt?: string;
}

export interface Job {
  id: number;
  title: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  location: string;
  remoteAllowed: boolean;
  jobType: JobType;
  experienceLevel: ExperienceLevel;
  salaryMin?: number;
  salaryMax?: number;
  currency: string;
  openPositions: number;
  applicationDeadline?: string;
  status: JobStatus;
  viewsCount: number;
  applicantsCount: number;
  company?: Company;
  recruiterId: number;
  recruiterName: string;
  skills: Skill[];
  saved?: boolean;
  alreadyApplied?: boolean;
  matchScore?: number;
  matchLevel?: MatchLevel;
  matchedSkills?: string[];
  missingSkills?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface Application {
  id: number;
  jobId: number;
  jobTitle: string;
  jobLocation: string;
  jobType: JobType;
  companyId: number;
  companyName: string;
  candidateId: number;
  candidateName: string;
  candidateEmail: string;
  candidateHeadline?: string;
  candidateLocation?: string;
  candidateExperience?: number;
  resumeId?: number;
  resumeFileName?: string;
  coverLetter?: string;
  status: ApplicationStatus;
  recruiterNotes?: string;
  matchScore: number;
  matchLevel?: MatchLevel;
  matchedSkills?: string[];
  missingSkills?: string[];
  candidateSkills?: Skill[];
  appliedAt: string;
  updatedAt?: string;
}

export interface SavedJob {
  id: number;
  job: Job;
  savedAt: string;
}

export interface Interview {
  id: number;
  applicationId: number;
  jobId: number;
  jobTitle: string;
  companyName: string;
  candidateId: number;
  candidateName: string;
  candidateEmail: string;
  scheduledById: number;
  scheduledByName: string;
  scheduledAt: string;
  durationMinutes: number;
  mode: InterviewMode;
  meetingLinkOrLocation?: string;
  interviewerName?: string;
  notes?: string;
  feedback?: string;
  status: InterviewStatus;
  createdAt: string;
}

export interface NotificationItem {
  id: number;
  type: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface ReportedJob {
  id: number;
  jobId: number;
  jobTitle: string;
  companyName: string;
  jobStatus: JobStatus;
  reportedById: number;
  reportedByName: string;
  reportedByEmail: string;
  reason: string;
  description?: string;
  status: ReportStatus;
  adminNotes?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface CandidateDashboard {
  totalApplications: number;
  shortlistedCount: number;
  interviewsCount: number;
  savedJobsCount: number;
  resumesCount: number;
  profileCompletion: number;
  recentApplications: Application[];
  upcomingInterviews: Interview[];
  recommendedJobs: Job[];
  applicationsByStatus: Record<string, number>;
}

export interface RecruiterDashboard {
  totalJobs: number;
  activeJobs: number;
  totalApplicants: number;
  shortlistedCount: number;
  interviewsScheduled: number;
  approved: boolean;
  applicantsByStatus: Record<string, number>;
  recentApplications: Application[];
  upcomingInterviews: Interview[];
}

export interface AdminDashboard {
  totalUsers: number;
  totalCandidates: number;
  totalRecruiters: number;
  pendingRecruiters: number;
  suspendedUsers: number;
  totalCompanies: number;
  totalJobs: number;
  activeJobs: number;
  totalApplications: number;
  pendingReports: number;
  applicationsByStatus: Record<string, number>;
  jobsByType: Record<string, number>;
  recentReports: ReportedJob[];
  pendingRecruiterList: RecruiterProfile[];
}

export interface PublicStats {
  activeJobs: number;
  companies: number;
  candidates: number;
  applications: number;
}
