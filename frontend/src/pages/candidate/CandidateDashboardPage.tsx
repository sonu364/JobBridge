import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, Briefcase, Calendar, CheckCircle2, FileText, Sparkles } from 'lucide-react';
import { candidateApi } from '../../api/services';
import { extractErrorMessage } from '../../api/client';
import type { CandidateDashboard } from '../../types';
import { Badge, ErrorBanner, PageHeader, Skeleton, StatCard } from '../../components/ui';
import { formatDateTime, getApplicationBadgeClass, getMatchBadgeClass, humanizeEnum } from '../../utils/format';

export function CandidateDashboardPage() {
  const [data, setData] = useState<CandidateDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    candidateApi
      .dashboard()
      .then(setData)
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-56" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  if (error || !data) {
    return <ErrorBanner message={error || 'Unable to load dashboard.'} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Candidate Dashboard"
        subtitle="Track your applications, upcoming interviews, and skill-matched opportunities."
        action={
          <Link to="/candidate/jobs" className="btn-primary">
            <Briefcase className="h-4 w-4" /> Browse Jobs
          </Link>
        }
      />

      {/* Profile completion prompt */}
      {data.profileCompletion < 100 && (
        <div className="card p-4 bg-blue-50/50 border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="font-semibold text-slate-900">Profile Completion</span>
              <span className="font-semibold text-blue-700">{data.profileCompletion}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-blue-100 overflow-hidden">
              <div className="h-full bg-blue-600 rounded-full" style={{ width: `${data.profileCompletion}%` }} />
            </div>
          </div>
          <Link to="/candidate/profile/edit" className="btn-secondary shrink-0">
            Complete Profile →
          </Link>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Applications Sent" value={data.totalApplications} icon={Briefcase} />
        <StatCard label="Shortlisted & Active" value={data.shortlistedCount} icon={CheckCircle2} accent="bg-emerald-50 text-emerald-600" />
        <StatCard label="Upcoming Interviews" value={data.interviewsCount} icon={Calendar} accent="bg-indigo-50 text-indigo-600" />
        <StatCard label="Saved Jobs" value={data.savedJobsCount} sublabel={`${data.resumesCount} resume(s) uploaded`} icon={Bookmark} accent="bg-amber-50 text-amber-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Applications */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Applications</h2>
            <Link to="/candidate/applications" className="text-xs font-semibold text-blue-600 hover:underline">
              View all →
            </Link>
          </div>
          {data.recentApplications.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No applications yet. Browse jobs to submit your first application.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentApplications.map((app) => (
                <div key={app.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <Link to={`/candidate/applications/${app.id}`} className="font-semibold text-sm text-slate-900 hover:text-blue-600">
                      {app.jobTitle}
                    </Link>
                    <p className="text-xs text-slate-500">{app.companyName} · {app.jobLocation}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getMatchBadgeClass(app.matchScore)}>{app.matchScore}% match</Badge>
                    <Badge className={getApplicationBadgeClass(app.status)}>{humanizeEnum(app.status)}</Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Interviews */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Upcoming Interviews</h2>
            <Link to="/candidate/interviews" className="text-xs font-semibold text-blue-600 hover:underline">
              Schedule →
            </Link>
          </div>
          {data.upcomingInterviews.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No interviews scheduled yet.</p>
          ) : (
            <div className="space-y-3">
              {data.upcomingInterviews.map((iv) => (
                <div key={iv.id} className="rounded-lg border border-slate-200 bg-slate-50/60 p-3">
                  <div className="text-sm font-semibold text-slate-900">{iv.jobTitle}</div>
                  <div className="text-xs text-slate-600">{iv.companyName}</div>
                  <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-blue-700">
                    <Calendar className="h-3.5 w-3.5" /> {formatDateTime(iv.scheduledAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recommended Jobs */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Sparkles className="h-4 w-4 text-blue-600" /> Recommended For Your Skills
          </h2>
          <Link to="/candidate/recommended" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">
            See all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {data.recommendedJobs.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">Add skills to your profile to unlock personalized job recommendations.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.recommendedJobs.map((job) => (
              <Link
                key={job.id}
                to={`/jobs/${job.id}`}
                className="rounded-lg border border-slate-200 p-4 hover:border-blue-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-sm text-slate-900">{job.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{job.company?.name} · {job.location}</div>
                  </div>
                  <Badge className={getMatchBadgeClass(job.matchScore, job.matchLevel)}>
                    {job.matchScore}% Match
                  </Badge>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
