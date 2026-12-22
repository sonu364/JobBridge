import type { ApplicationStatus, ExperienceLevel, InterviewStatus, JobStatus, JobType, MatchLevel, ReportStatus } from '../types';

export function formatSalary(min?: number, max?: number, currency = 'INR'): string {
  if (!min && !max) return 'Not disclosed';
  const fmt = (val: number) => {
    if (currency === 'INR' && val >= 100000) {
      const lpa = val / 100000;
      return `₹${Number.isInteger(lpa) ? lpa : lpa.toFixed(1)}L`;
    }
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(val);
  };
  if (min && max) return `${fmt(min)} – ${fmt(max)} / yr`;
  if (min) return `From ${fmt(min)} / yr`;
  return `Up to ${fmt(max!)} / yr`;
}

export function formatDate(dateStr?: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr?: string): string {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatFileSize(bytes?: number): string {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function humanizeEnum(value?: string): string {
  if (!value) return '—';
  return value
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function getApplicationBadgeClass(status: ApplicationStatus): string {
  switch (status) {
    case 'OFFERED':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'SHORTLISTED':
      return 'bg-indigo-50 text-indigo-700 ring-indigo-200';
    case 'INTERVIEW_SCHEDULED':
      return 'bg-blue-50 text-blue-700 ring-blue-200';
    case 'UNDER_REVIEW':
      return 'bg-amber-50 text-amber-700 ring-amber-200';
    case 'REJECTED':
      return 'bg-red-50 text-red-700 ring-red-200';
    case 'WITHDRAWN':
      return 'bg-slate-100 text-slate-600 ring-slate-200';
    default:
      return 'bg-slate-50 text-slate-700 ring-slate-200';
  }
}

export function getJobStatusBadgeClass(status: JobStatus): string {
  switch (status) {
    case 'ACTIVE':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'DRAFT':
      return 'bg-amber-50 text-amber-700 ring-amber-200';
    case 'CLOSED':
      return 'bg-slate-100 text-slate-700 ring-slate-200';
    case 'REMOVED':
      return 'bg-red-50 text-red-700 ring-red-200';
  }
}

export function getInterviewBadgeClass(status: InterviewStatus): string {
  switch (status) {
    case 'SCHEDULED':
      return 'bg-blue-50 text-blue-700 ring-blue-200';
    case 'RESCHEDULED':
      return 'bg-amber-50 text-amber-700 ring-amber-200';
    case 'COMPLETED':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'CANCELLED':
      return 'bg-red-50 text-red-700 ring-red-200';
  }
}

export function getReportBadgeClass(status: ReportStatus): string {
  switch (status) {
    case 'PENDING':
      return 'bg-amber-50 text-amber-700 ring-amber-200';
    case 'REVIEWED':
      return 'bg-blue-50 text-blue-700 ring-blue-200';
    case 'RESOLVED':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    case 'DISMISSED':
      return 'bg-slate-100 text-slate-600 ring-slate-200';
  }
}

export function getMatchBadgeClass(score?: number, level?: MatchLevel): string {
  const s = score ?? 0;
  if (level === 'EXCELLENT' || s >= 80) return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  if (level === 'GOOD' || s >= 60) return 'bg-blue-50 text-blue-700 ring-blue-200';
  if (level === 'PARTIAL' || s >= 35) return 'bg-amber-50 text-amber-700 ring-amber-200';
  return 'bg-slate-100 text-slate-600 ring-slate-200';
}

export const JOB_TYPES: { value: JobType; label: string }[] = [
  { value: 'FULL_TIME', label: 'Full-Time' },
  { value: 'PART_TIME', label: 'Part-Time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'INTERNSHIP', label: 'Internship' },
];

export const EXPERIENCE_LEVELS: { value: ExperienceLevel; label: string }[] = [
  { value: 'FRESHER', label: 'Fresher' },
  { value: 'JUNIOR', label: 'Junior (1–2 yrs)' },
  { value: 'MID', label: 'Mid (2–5 yrs)' },
  { value: 'SENIOR', label: 'Senior (5+ yrs)' },
  { value: 'LEAD', label: 'Lead / Principal' },
];

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  'APPLIED',
  'UNDER_REVIEW',
  'SHORTLISTED',
  'INTERVIEW_SCHEDULED',
  'OFFERED',
  'REJECTED',
  'WITHDRAWN',
];

export function parseJsonArray<T>(raw?: string): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
