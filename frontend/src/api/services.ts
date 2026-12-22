import { api } from './client';
import type {
  AdminDashboard,
  Application,
  ApplicationStatus,
  AuthResponse,
  CandidateDashboard,
  CandidateProfile,
  Company,
  ExperienceLevel,
  Interview,
  InterviewMode,
  InterviewStatus,
  Job,
  JobStatus,
  JobType,
  NotificationItem,
  PageResponse,
  PublicStats,
  RecruiterDashboard,
  RecruiterProfile,
  ReportedJob,
  ReportStatus,
  Resume,
  Role,
  SavedJob,
  Skill,
  SkillProficiency,
  User,
  AccountStatus,
} from '../types';

export const authApi = {
  registerCandidate: (data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    location?: string;
    headline?: string;
  }) => api.post<AuthResponse>('/auth/register/candidate', data).then((r) => r.data),

  registerRecruiter: (data: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    companyName: string;
    industry?: string;
    companyLocation?: string;
    designation?: string;
  }) => api.post<AuthResponse>('/auth/register/recruiter', data).then((r) => r.data),

  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data).then((r) => r.data),

  logout: () => api.post('/auth/logout').then((r) => r.data),

  verifyEmail: (token: string) =>
    api.get<{ message: string }>('/auth/verify-email', { params: { token } }).then((r) => r.data),

  forgotPassword: (email: string) =>
    api.post<{ message: string; tokenPreview?: string }>('/auth/forgot-password', { email }).then((r) => r.data),

  resetPassword: (data: { token: string; newPassword: string }) =>
    api.post<{ message: string }>('/auth/reset-password', data).then((r) => r.data),

  me: () => api.get<User>('/users/me').then((r) => r.data),

  updateMe: (data: { fullName: string; phone?: string }) =>
    api.put<User>('/users/me', data).then((r) => r.data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.patch<{ message: string }>('/users/me/password', data).then((r) => r.data),

  contact: (data: { name: string; email: string; subject: string; message: string }) =>
    api.post<{ message: string }>('/users/contact', data).then((r) => r.data),
};

export interface JobSearchParams {
  keyword?: string;
  location?: string;
  jobType?: JobType | '';
  experienceLevel?: ExperienceLevel | '';
  remoteOnly?: boolean;
  minSalary?: number | '';
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: string;
}

export const jobsApi = {
  search: (params: JobSearchParams) => {
    const clean = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== '' && v !== undefined && v !== null)
    );
    return api.get<PageResponse<Job>>('/jobs', { params: clean }).then((r) => r.data);
  },

  getById: (id: number, trackView = true) =>
    api.get<Job>(`/jobs/${id}`, { params: { trackView } }).then((r) => r.data),

  getSkills: (query?: string) =>
    api.get<Skill[]>('/jobs/skills', { params: query ? { query } : {} }).then((r) => r.data),

  getPublicStats: () => api.get<PublicStats>('/jobs/stats/public').then((r) => r.data),

  create: (data: Record<string, unknown>) => api.post<Job>('/jobs', data).then((r) => r.data),

  update: (id: number, data: Record<string, unknown>) => api.put<Job>(`/jobs/${id}`, data).then((r) => r.data),

  remove: (id: number) => api.delete(`/jobs/${id}`),

  report: (id: number, data: { reason: string; description?: string }) =>
    api.post<{ message: string }>(`/jobs/${id}/report`, data).then((r) => r.data),
};

export const candidateApi = {
  dashboard: () => api.get<CandidateDashboard>('/candidates/dashboard').then((r) => r.data),
  profile: () => api.get<CandidateProfile>('/candidates/profile').then((r) => r.data),
  updateProfile: (data: Partial<CandidateProfile>) =>
    api.put<CandidateProfile>('/candidates/profile', data).then((r) => r.data),
  addSkill: (data: { skillName: string; category?: string; proficiency: SkillProficiency }) =>
    api.post<Skill[]>('/candidates/skills', data).then((r) => r.data),
  removeSkill: (skillId: number) => api.delete(`/candidates/skills/${skillId}`),
  savedJobs: (page = 0, size = 12) =>
    api.get<PageResponse<SavedJob>>('/candidates/saved-jobs', { params: { page, size } }).then((r) => r.data),
  saveJob: (jobId: number) => api.post(`/candidates/saved-jobs/${jobId}`),
  unsaveJob: (jobId: number) => api.delete(`/candidates/saved-jobs/${jobId}`),
  recommendedJobs: () => api.get<Job[]>('/candidates/recommended-jobs').then((r) => r.data),
};

export const resumesApi = {
  list: () => api.get<Resume[]>('/resumes').then((r) => r.data),
  upload: (file: File, setPrimary = false) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('setPrimary', String(setPrimary));
    return api
      .post<Resume>('/resumes', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data);
  },
  setPrimary: (resumeId: number) => api.patch<Resume>(`/resumes/${resumeId}/primary`).then((r) => r.data),
  remove: (resumeId: number) => api.delete(`/resumes/${resumeId}`),
  download: async (resumeId: number, fileName: string) => {
    const response = await api.get(`/resumes/${resumeId}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName || 'resume.pdf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

export const applicationsApi = {
  apply: (data: { jobId: number; resumeId?: number; coverLetter?: string }) =>
    api.post<Application>('/applications', data).then((r) => r.data),
  my: (status?: ApplicationStatus | '', page = 0, size = 10) =>
    api
      .get<PageResponse<Application>>('/applications/my', {
        params: { page, size, ...(status ? { status } : {}) },
      })
      .then((r) => r.data),
  recruiter: (jobId?: number | '', status?: ApplicationStatus | '', page = 0, size = 10) =>
    api
      .get<PageResponse<Application>>('/applications/recruiter', {
        params: { page, size, ...(jobId ? { jobId } : {}), ...(status ? { status } : {}) },
      })
      .then((r) => r.data),
  getById: (id: number) => api.get<Application>(`/applications/${id}`).then((r) => r.data),
  withdraw: (id: number) => api.patch<Application>(`/applications/${id}/withdraw`).then((r) => r.data),
  updateStatus: (id: number, data: { status: ApplicationStatus; recruiterNotes?: string }) =>
    api.patch<Application>(`/applications/${id}/status`, data).then((r) => r.data),
};

export const recruiterApi = {
  dashboard: () => api.get<RecruiterDashboard>('/recruiters/dashboard').then((r) => r.data),
  profile: () => api.get<RecruiterProfile>('/recruiters/profile').then((r) => r.data),
  updateProfile: (data: { fullName?: string; phone?: string; designation?: string; department?: string; bio?: string }) =>
    api.put<RecruiterProfile>('/recruiters/profile', data).then((r) => r.data),
  company: () => api.get<Company>('/recruiters/company').then((r) => r.data),
  updateCompany: (data: Partial<Company>) => api.put<Company>('/recruiters/company', data).then((r) => r.data),
  myJobs: (status?: JobStatus | '', page = 0, size = 10) =>
    api
      .get<PageResponse<Job>>('/recruiters/jobs', {
        params: { page, size, ...(status ? { status } : {}) },
      })
      .then((r) => r.data),
  searchCandidates: (keyword?: string, location?: string, page = 0, size = 10) =>
    api
      .get<PageResponse<CandidateProfile>>('/recruiters/candidates', {
        params: { page, size, ...(keyword ? { keyword } : {}), ...(location ? { location } : {}) },
      })
      .then((r) => r.data),
  candidateDetails: (candidateProfileId: number) =>
    api.get<CandidateProfile>(`/recruiters/candidates/${candidateProfileId}`).then((r) => r.data),
};

export const interviewsApi = {
  schedule: (data: {
    applicationId: number;
    scheduledAt: string;
    durationMinutes: number;
    mode: InterviewMode;
    meetingLinkOrLocation?: string;
    interviewerName?: string;
    notes?: string;
  }) => api.post<Interview>('/interviews', data).then((r) => r.data),
  update: (
    id: number,
    data: {
      scheduledAt?: string;
      durationMinutes?: number;
      mode?: InterviewMode;
      meetingLinkOrLocation?: string;
      interviewerName?: string;
      notes?: string;
      feedback?: string;
      status?: InterviewStatus;
    }
  ) => api.put<Interview>(`/interviews/${id}`, data).then((r) => r.data),
  cancel: (id: number) => api.delete(`/interviews/${id}`),
  candidate: (page = 0, size = 10) =>
    api.get<PageResponse<Interview>>('/interviews/candidate', { params: { page, size } }).then((r) => r.data),
  recruiter: (page = 0, size = 10) =>
    api.get<PageResponse<Interview>>('/interviews/recruiter', { params: { page, size } }).then((r) => r.data),
  forApplication: (applicationId: number) =>
    api.get<Interview[]>(`/interviews/application/${applicationId}`).then((r) => r.data),
};

export const notificationsApi = {
  list: (page = 0, size = 20) =>
    api.get<PageResponse<NotificationItem>>('/notifications', { params: { page, size } }).then((r) => r.data),
  unreadCount: () => api.get<{ count: number }>('/notifications/unread-count').then((r) => r.data.count),
  markRead: (id: number) => api.patch<NotificationItem>(`/notifications/${id}/read`).then((r) => r.data),
  markAllRead: () => api.patch('/notifications/read-all').then((r) => r.data),
};

export const adminApi = {
  dashboard: () => api.get<AdminDashboard>('/admin/dashboard').then((r) => r.data),
  users: (params: { role?: Role | ''; status?: AccountStatus | ''; search?: string; page?: number; size?: number }) => {
    const clean = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined));
    return api.get<PageResponse<User>>('/admin/users', { params: clean }).then((r) => r.data);
  },
  updateUserStatus: (userId: number, status: AccountStatus) =>
    api.patch<User>(`/admin/users/${userId}/status`, { status }).then((r) => r.data),
  recruiters: (approved?: boolean, page = 0, size = 10) =>
    api
      .get<PageResponse<RecruiterProfile>>('/admin/recruiters', {
        params: { page, size, ...(approved !== undefined ? { approved } : {}) },
      })
      .then((r) => r.data),
  approveRecruiter: (recruiterProfileId: number) =>
    api.patch<RecruiterProfile>(`/admin/recruiters/${recruiterProfileId}/approve`).then((r) => r.data),
  jobs: (keyword?: string, status?: JobStatus | '', page = 0, size = 10) =>
    api
      .get<PageResponse<Job>>('/admin/jobs', {
        params: { page, size, ...(keyword ? { keyword } : {}), ...(status ? { status } : {}) },
      })
      .then((r) => r.data),
  updateJobStatus: (jobId: number, status: JobStatus) =>
    api.patch<Job>(`/admin/jobs/${jobId}/status`, { status }).then((r) => r.data),
  deleteJob: (jobId: number) => api.delete(`/admin/jobs/${jobId}`),
  reports: (status?: ReportStatus | '', page = 0, size = 10) =>
    api
      .get<PageResponse<ReportedJob>>('/admin/reports', {
        params: { page, size, ...(status ? { status } : {}) },
      })
      .then((r) => r.data),
  resolveReport: (reportId: number, data: { status: ReportStatus; adminNotes?: string; removeJob?: boolean }) =>
    api.patch<ReportedJob>(`/admin/reports/${reportId}`, data).then((r) => r.data),
};
